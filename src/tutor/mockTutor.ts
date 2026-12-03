import { composeReply } from './replies';
import type { TutorService } from './types';

function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(signal.reason);
      },
      { once: true },
    );
  });
}

/**
 * Splits a reply into stream chunks. Math spans are kept whole so KaTeX never renders half an equation;
 * everything else streams a few characters at a time, like model tokens.
 */
export function chunk(text: string): string[] {
  const chunks: string[] = [];
  for (const part of text.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/)) {
    if (part.startsWith('$')) {
      chunks.push(part);
      continue;
    }
    let i = 0;
    while (i < part.length) {
      const size = 3 + Math.floor(Math.random() * 5);
      chunks.push(part.slice(i, i + size));
      i += size;
    }
  }
  return chunks.filter(Boolean);
}

/** Simulated tutor: a short "thinking" pause, then a streamed reply from the local library. */
export const mockTutor: TutorService = {
  async stream({ messages, subjectId, mode, variant }, onDelta, signal) {
    const last = messages.at(-1);
    if (!last || last.role !== 'user') throw new Error('Tutor request must end with a student message');
    const reply = composeReply(last, subjectId, mode, variant);
    await wait(650 + Math.random() * 500, signal);
    for (const piece of chunk(reply.text)) {
      onDelta(piece);
      await wait(piece.startsWith('$') ? 60 : 14 + Math.random() * 12, signal);
    }
    return { subjectId: reply.subjectId };
  },
};
