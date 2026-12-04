import { getProfile } from '../data/profile';
import type { SubjectId } from '../data/types';
import { describeClaudeError, isCancelled } from '../lib/claude';
import { createStore } from '../lib/store';
import { claudeTutor } from './claudeTutor';
import { appendMessage, getConversation, removeLastAssistantMessage, uid } from './conversations';
import type { Attachment, Ending, LearningMode, TutorService } from './types';

export interface ActiveReply {
  conversationId: string;
  messageId: string;
  content: string;
  phase: 'thinking' | 'streaming';
  subjectId: SubjectId | null;
  mode: LearningMode;
}

/** The reply currently being generated, if any. One at a time across the app. */
export const activeReplyStore = createStore<ActiveReply | null>(null);

/** Why the last reply failed, shown in its conversation until the student retries or asks again. */
export const replyErrorStore = createStore<{ conversationId: string; message: string } | null>(null);

const tutor: TutorService = claudeTutor;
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
  replyErrorStore.set(null);
  appendMessage(conversationId, {
    id: uid(),
    role: 'user',
    content: input.text,
    createdAt: new Date().toISOString(),
    attachments: input.attachments,
    subjectId: input.subjectId,
    mode: input.mode,
    ending: 'complete',
  });
  return track(respond(conversationId, input.subjectId, input.mode));
}

export async function regenerate(conversationId: string): Promise<void> {
  await settle();
  replyErrorStore.set(null);
  const previous = removeLastAssistantMessage(conversationId);
  return track(respond(conversationId, previous.subjectId, previous.mode));
}

/** Answers the student's last message again after a failed reply. */
export async function retry(conversationId: string): Promise<void> {
  await settle();
  replyErrorStore.set(null);
  const last = getConversation(conversationId)?.messages.at(-1);
  if (last?.role !== 'user') throw new Error('Nothing to retry: the last message is not from the student');
  return track(respond(conversationId, last.subjectId, last.mode));
}

export function stop(): void {
  abort?.abort();
}

async function respond(conversationId: string, subjectId: SubjectId | null, mode: LearningMode) {
  const conversation = getConversation(conversationId);
  if (!conversation) throw new Error(`Unknown conversation: ${conversationId}`);

  activeReplyStore.set({ conversationId, messageId: uid(), content: '', phase: 'thinking', subjectId, mode });
  abort = new AbortController();

  let ending: Ending = 'complete';
  try {
    const result = await tutor.stream(
      { messages: conversation.messages, subjectId, mode, profile: getProfile() },
      (text) => activeReplyStore.set((r) => r && { ...r, phase: 'streaming', content: text }),
      abort.signal,
    );
    activeReplyStore.set((r) => r && { ...r, content: result.text });
    if (result.truncated) ending = 'truncated';
  } catch (error) {
    if (!isCancelled(error)) {
      activeReplyStore.set(null);
      replyErrorStore.set({ conversationId, message: describeClaudeError(error) });
      return;
    }
    ending = 'stopped';
    if (error.text !== undefined) activeReplyStore.set((r) => r && { ...r, content: error.text! });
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
    subjectId,
    mode,
    ending,
  });
  activeReplyStore.set(null);
}
