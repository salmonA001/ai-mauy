import type { SubjectId } from '../data/types';
import { createStore } from '../lib/store';
import { appendMessage, getConversation, removeLastAssistantMessage, uid } from './conversations';
import { mockTutor } from './mockTutor';
import type { Attachment, LearningMode, TutorService } from './types';

export interface ActiveReply {
  conversationId: string;
  messageId: string;
  content: string;
  phase: 'thinking' | 'streaming';
  subjectId: SubjectId | null;
  mode: LearningMode;
  variant: number;
}

/** The reply currently being generated, if any. One at a time across the app. */
export const activeReplyStore = createStore<ActiveReply | null>(null);

const tutor: TutorService = mockTutor;
let abort: AbortController | null = null;
let pending: Promise<void> | null = null;

/** A new question interrupts any answer still being written. */
async function settle() {
  if (!pending) return;
  stop();
  await pending;
}

function track(reply: Promise<void>): Promise<void> {
  pending = reply.finally(() => {
    pending = null;
  });
  return pending;
}

export async function ask(
  conversationId: string,
  input: { text: string; attachments: Attachment[]; subjectId: SubjectId | null; mode: LearningMode },
): Promise<void> {
  await settle();
  appendMessage(conversationId, {
    id: uid(),
    role: 'user',
    content: input.text,
    createdAt: new Date().toISOString(),
    attachments: input.attachments,
    subjectId: input.subjectId,
    mode: input.mode,
    variant: 0,
    stopped: false,
  });
  return track(respond(conversationId, input.subjectId, input.mode, 0));
}

export async function regenerate(conversationId: string): Promise<void> {
  await settle();
  const previous = removeLastAssistantMessage(conversationId);
  return track(respond(conversationId, previous.subjectId, previous.mode, previous.variant + 1));
}

export function stop(): void {
  abort?.abort(new DOMException('Stopped by student', 'AbortError'));
}

async function respond(conversationId: string, subjectId: SubjectId | null, mode: LearningMode, variant: number) {
  const conversation = getConversation(conversationId);
  if (!conversation) throw new Error(`Unknown conversation: ${conversationId}`);

  const reply: ActiveReply = { conversationId, messageId: uid(), content: '', phase: 'thinking', subjectId, mode, variant };
  activeReplyStore.set(reply);
  abort = new AbortController();

  let stopped = false;
  let answeredSubject = subjectId;
  try {
    const result = await tutor.stream(
      { messages: conversation.messages, subjectId, mode, variant },
      (delta) => activeReplyStore.set((r) => r && { ...r, phase: 'streaming', content: r.content + delta }),
      abort.signal,
    );
    answeredSubject = result.subjectId;
  } catch (error) {
    if (!(error instanceof DOMException && error.name === 'AbortError')) {
      activeReplyStore.set(null);
      throw error;
    }
    stopped = true;
  } finally {
    abort = null;
  }

  const final = activeReplyStore.get()!;
  appendMessage(conversationId, {
    id: final.messageId,
    role: 'assistant',
    content: final.content,
    createdAt: new Date().toISOString(),
    attachments: [],
    subjectId: answeredSubject,
    mode,
    variant,
    stopped,
  });
  activeReplyStore.set(null);
}
