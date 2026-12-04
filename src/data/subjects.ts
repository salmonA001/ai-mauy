import type { Subject, SubjectId } from './types';

export const subjects: Subject[] = [
  { id: 'math', name: 'คณิตศาสตร์' },
  { id: 'physics', name: 'ฟิสิกส์' },
  { id: 'chemistry', name: 'เคมี' },
  { id: 'english', name: 'ภาษาอังกฤษ' },
  { id: 'computing', name: 'วิทยาการคำนวณ' },
];

export function getSubject(id: SubjectId): Subject {
  const subject = subjects.find((s) => s.id === id);
  if (!subject) throw new Error(`Unknown subject: ${id}`);
  return subject;
}
