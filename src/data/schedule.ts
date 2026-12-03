import { addDays, startOfDay } from '../lib/format';
import type { ScheduleItem, ScheduleKind, SubjectId } from './types';

export const kindLabels: Record<ScheduleKind, string> = {
  class: 'ติวสด',
  practice: 'ฝึกทำโจทย์',
  review: 'ทบทวนกับหมวย',
  reading: 'อ่านบทเรียน',
  quiz: 'แบบทดสอบย่อย',
};

type Template = [
  dayOffset: number,
  time: string,
  subjectId: SubjectId,
  kind: ScheduleKind,
  title: string,
  minutes: number,
  lessonId?: string,
];

/** A rolling two-week plan anchored to today, so the demo always looks current. */
const templates: Template[] = [
  [-3, '17:00', 'math', 'reading', 'อนุพันธ์จากนิยาม', 30, 'm-derivative'],
  [-2, '19:00', 'chemistry', 'class', 'ติวสด: สมดุลเคมี', 60],
  [-1, '17:30', 'english', 'practice', 'Conditionals 15 ข้อ', 25, 'e-conditionals'],
  [-1, '19:30', 'physics', 'reading', 'การเคลื่อนที่แบบโพรเจกไทล์', 30, 'p-projectile'],
  [0, '16:30', 'math', 'review', 'ทบทวนกฎลูกโซ่', 30, 'm-chain'],
  [0, '19:00', 'physics', 'class', 'ติวสด: โพรเจกไทล์และการเคลื่อนที่แนวโค้ง', 60],
  [0, '20:30', 'english', 'practice', 'Second & Third Conditional', 20, 'e-conditionals'],
  [1, '17:00', 'chemistry', 'reading', 'หลักของเลอชาเตอลิเอ', 25, 'c-lechatelier'],
  [1, '19:30', 'computing', 'practice', 'เขียน Recursion 5 ข้อ', 40, 'cs-recursion'],
  [2, '18:00', 'math', 'quiz', 'แบบทดสอบย่อย: อนุพันธ์', 45],
  [3, '17:30', 'english', 'reading', 'Reading: Inference Questions', 20, 'e-inference'],
  [3, '19:00', 'physics', 'reading', 'การเคลื่อนที่แบบวงกลม', 25, 'p-circular'],
  [4, '09:00', 'math', 'class', 'ติวสด: ค่าสูงสุดและค่าต่ำสุด', 90, 'm-extrema'],
  [6, '10:00', 'chemistry', 'class', 'ติวสด: กรด–เบส', 60, 'c-acidbase'],
  [7, '17:00', 'computing', 'reading', 'อัลกอริทึมการเรียงลำดับ', 30, 'cs-sorting'],
  [8, '18:30', 'physics', 'quiz', 'แบบทดสอบย่อย: แนวโค้ง', 45],
  [9, '19:00', 'math', 'review', 'ทบทวนโจทย์ประยุกต์อนุพันธ์', 30, 'm-extrema'],
  [10, '17:00', 'english', 'class', 'ติวสด: Reading Strategies', 60],
];

export function buildSchedule(now = new Date()): ScheduleItem[] {
  const today = startOfDay(now);
  return templates.map(([offset, time, subjectId, kind, title, minutes, lessonId], i) => {
    const [h, m] = time.split(':').map(Number);
    const start = addDays(today, offset);
    start.setHours(h, m);
    return { id: `s${i}`, subjectId, kind, title, minutes, lessonId, start };
  });
}
