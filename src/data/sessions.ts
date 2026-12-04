import { createPersistentStore } from '../lib/store';
import type { StudySession } from './types';

/** Study sessions the student planned, oldest first. */
export const sessionsStore = createPersistentStore<StudySession[]>('sessions', []);

export function addSession(session: Omit<StudySession, 'id'>): void {
  const created = { ...session, id: crypto.randomUUID() };
  sessionsStore.set((all) => [...all, created].sort((a, b) => a.start.localeCompare(b.start)));
}

export function removeSession(id: string): void {
  sessionsStore.set((all) => all.filter((s) => s.id !== id));
}
