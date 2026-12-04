import { createPersistentStore } from '../lib/store';
import { getLesson, lessonsFor } from './lessons';
import { getProfile } from './profile';
import type { LessonProgress, LessonWithProgress } from './types';

export const progressStore = createPersistentStore<Record<string, LessonProgress>>('lessonProgress', {});

const empty: LessonProgress = { completedSections: 0, lastOpenedAt: null, completedAt: null };

export function withProgress(lessonId: string, all = progressStore.get()): LessonWithProgress {
  const lesson = getLesson(lessonId);
  const progress = all[lessonId] ?? empty;
  const ratio = progress.completedSections / lesson.sections.length;
  const status = progress.completedAt ? 'completed' : progress.completedSections > 0 ? 'in-progress' : 'not-started';
  return { ...lesson, progress, ratio, status };
}

/** Every lesson of the student's grade, with how far they got. */
export function allLessonsWithProgress(): LessonWithProgress[] {
  const all = progressStore.get();
  return lessonsFor(getProfile().grade).map((l) => withProgress(l.id, all));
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
