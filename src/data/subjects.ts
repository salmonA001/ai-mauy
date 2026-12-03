import type { Subject, SubjectId } from './types';

export const subjects: Subject[] = [
  { id: 'math', name: 'คณิตศาสตร์', course: 'คณิตศาสตร์เพิ่มเติม ม.5', totalUnits: 12, completedUnits: 6, currentUnit: 'แคลคูลัสเบื้องต้น' },
  { id: 'physics', name: 'ฟิสิกส์', course: 'ฟิสิกส์ ม.5', totalUnits: 10, completedUnits: 4, currentUnit: 'การเคลื่อนที่แนวโค้ง' },
  { id: 'chemistry', name: 'เคมี', course: 'เคมี ม.5', totalUnits: 9, completedUnits: 5, currentUnit: 'สมดุลเคมี' },
  {
    id: 'english',
    name: 'ภาษาอังกฤษ',
    course: 'English for Academic Purposes',
    totalUnits: 8,
    completedUnits: 5,
    currentUnit: 'Grammar in context',
  },
  {
    id: 'computing',
    name: 'วิทยาการคำนวณ',
    course: 'วิทยาการคำนวณ ม.5',
    totalUnits: 6,
    completedUnits: 3,
    currentUnit: 'อัลกอริทึมและการเขียนโปรแกรม',
  },
];

export function getSubject(id: SubjectId): Subject {
  const subject = subjects.find((s) => s.id === id);
  if (!subject) throw new Error(`Unknown subject: ${id}`);
  return subject;
}
