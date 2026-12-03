import { createPersistentStore } from '../lib/store';
import { getLesson, lessons } from './lessons';
import type { LessonProgress, LessonWithProgress } from './types';

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();

/** Seed progress for the demo student, relative to first launch. */
const seed: Record<string, LessonProgress> = {
  'm-limit': { completedSections: 3, lastOpenedAt: hoursAgo(24 * 9), completedAt: hoursAgo(24 * 9) },
  'm-continuity': { completedSections: 2, lastOpenedAt: hoursAgo(24 * 6), completedAt: hoursAgo(24 * 6) },
  'm-derivative': { completedSections: 3, lastOpenedAt: hoursAgo(24 * 3), completedAt: hoursAgo(24 * 3) },
  'm-chain': { completedSections: 2, lastOpenedAt: hoursAgo(3), completedAt: null },
  'p-projectile': { completedSections: 1, lastOpenedAt: hoursAgo(22), completedAt: null },
  'c-equilibrium': { completedSections: 3, lastOpenedAt: hoursAgo(24 * 4), completedAt: hoursAgo(24 * 4) },
  'c-lechatelier': { completedSections: 1, lastOpenedAt: hoursAgo(48), completedAt: null },
  'e-perfect': { completedSections: 2, lastOpenedAt: hoursAgo(24 * 5), completedAt: hoursAgo(24 * 5) },
  'e-conditionals': { completedSections: 2, lastOpenedAt: hoursAgo(27), completedAt: null },
  'cs-recursion': { completedSections: 1, lastOpenedAt: hoursAgo(52), completedAt: null },
  'cs-bigo': { completedSections: 2, lastOpenedAt: hoursAgo(24 * 8), completedAt: hoursAgo(24 * 8) },
};

export const progressStore = createPersistentStore<Record<string, LessonProgress>>('progress', seed);

const empty: LessonProgress = { completedSections: 0, lastOpenedAt: null, completedAt: null };

export function withProgress(lessonId: string, all = progressStore.get()): LessonWithProgress {
  const lesson = getLesson(lessonId);
  const progress = all[lessonId] ?? empty;
  const ratio = progress.completedSections / lesson.sections.length;
  const status = progress.completedAt ? 'completed' : progress.completedSections > 0 ? 'in-progress' : 'not-started';
  return { ...lesson, progress, ratio, status };
}

export function allLessonsWithProgress(): LessonWithProgress[] {
  const all = progressStore.get();
  return lessons.map((l) => withProgress(l.id, all));
}

export function markOpened(lessonId: string): void {
  progressStore.set((prev) => ({
    ...prev,
    [lessonId]: { ...(prev[lessonId] ?? empty), lastOpenedAt: new Date().toISOString() },
  }));
}

/** Mark the next section as understood. Returns true when this completes the lesson. */
export function completeSection(lessonId: string): boolean {
  const total = getLesson(lessonId).sections.length;
  const current = progressStore.get()[lessonId] ?? empty;
  if (current.completedAt) throw new Error(`Lesson already completed: ${lessonId}`);
  const completedSections = current.completedSections + 1;
  const done = completedSections === total;
  progressStore.set((prev) => ({
    ...prev,
    [lessonId]: {
      completedSections,
      lastOpenedAt: new Date().toISOString(),
      completedAt: done ? new Date().toISOString() : null,
    },
  }));
  return done;
}

export function restartLesson(lessonId: string): void {
  progressStore.set((prev) => ({ ...prev, [lessonId]: { ...empty, lastOpenedAt: new Date().toISOString() } }));
}
