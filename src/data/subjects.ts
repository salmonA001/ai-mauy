import { levelOf, type Grade } from './grades';
import type { Subject, SubjectId } from './types';

/** ป.1–ม.3 study general science; ม.4–ม.6 split it into physics and chemistry. */
export const subjects: Subject[] = [
  { id: 'math', name: 'คณิตศาสตร์', levels: ['primary', 'lower', 'upper'] },
  { id: 'science', name: 'วิทยาศาสตร์', levels: ['primary', 'lower'] },
  { id: 'physics', name: 'ฟิสิกส์', levels: ['upper'] },
  { id: 'chemistry', name: 'เคมี', levels: ['upper'] },
  { id: 'english', name: 'ภาษาอังกฤษ', levels: ['primary', 'lower', 'upper'] },
  { id: 'computing', name: 'วิทยาการคำนวณ', levels: ['primary', 'lower', 'upper'] },
];

export function getSubject(id: SubjectId): Subject {
  const subject = subjects.find((s) => s.id === id);
  if (!subject) throw new Error(`Unknown subject: ${id}`);
  return subject;
}

/** The subjects taught in this grade. */
export function subjectsFor(grade: Grade): Subject[] {
  const level = levelOf(grade);
  return subjects.filter((s) => s.levels.includes(level));
}
