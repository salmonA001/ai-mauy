import type { SubjectId } from '../data/types';
import { createPersistentStore } from '../lib/store';
import { seedConversations } from './seed';
import type { Conversation, LearningMode, Message } from './types';

export const conversationsStore = createPersistentStore<Conversation[]>('conversations', seedConversations());

export const uid = () => crypto.randomUUID();

export function getConversation(id: string): Conversation | undefined {
  return conversationsStore.get().find((c) => c.id === id);
}

export function createConversation(subjectId: SubjectId | null, mode: LearningMode, firstMessage: string): Conversation {
  const now = new Date().toISOString();
  const conversation: Conversation = {
    id: uid(),
    title: titleFrom(firstMessage),
    subjectId,
    mode,
    createdAt: now,
    updatedAt: now,
    messages: [],
  };
  conversationsStore.set((all) => [conversation, ...all]);
  return conversation;
}

function titleFrom(text: string): string {
  const line = text.trim().split('\n')[0];
  if (line === '') return 'ไฟล์แนบ';
  return line.length > 48 ? `${line.slice(0, 47)}…` : line;
}

function update(id: string, change: (c: Conversation) => Conversation) {
  conversationsStore.set((all) => {
    if (!all.some((c) => c.id === id)) throw new Error(`Unknown conversation: ${id}`);
    return all.map((c) => (c.id === id ? change(c) : c));
  });
}

export function appendMessage(id: string, message: Message): void {
  update(id, (c) => ({ ...c, updatedAt: message.createdAt, messages: [...c.messages, message] }));
}

export function removeLastAssistantMessage(id: string): Message {
  const conversation = getConversation(id);
  const last = conversation?.messages.at(-1);
  if (!last || last.role !== 'assistant') throw new Error('Last message is not from the tutor');
  update(id, (c) => ({ ...c, messages: c.messages.slice(0, -1) }));
  return last;
}

export function setConversationSettings(id: string, settings: { subjectId?: SubjectId | null; mode?: LearningMode }): void {
  update(id, (c) => ({ ...c, ...settings }));
}

export function deleteConversation(id: string): void {
  conversationsStore.set((all) => all.filter((c) => c.id !== id));
}
