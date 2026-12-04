import { levelOf, type Grade } from './grades';
import { myLessonsStore } from './myLessons';
import type { Lesson, LessonSection, SubjectId } from './types';

const files = import.meta.glob('./lessons/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

function sectionsFor(lessonId: string): LessonSection[] {
  const markdown = files[`./lessons/${lessonId}.md`];
  if (markdown === undefined) throw new Error(`Missing lesson content: ${lessonId}`);
  return markdown
    .split(/^## /m)
    .filter((part) => part.trim())
    .map((part, i) => {
      const newline = part.indexOf('\n');
      return { id: `${lessonId}-${i + 1}`, title: part.slice(0, newline).trim(), body: part.slice(newline + 1).trim() };
    });
}

type LessonMeta = Omit<Lesson, 'sections'>;

const meta: LessonMeta[] = [
  {
    id: 'm-limit',
    subjectId: 'math',
    unit: 'แคลคูลัสเบื้องต้น',
    title: 'ลิมิตของฟังก์ชัน',
    minutes: 25,
    summary: 'ความหมายของลิมิต ลิมิตซ้าย–ขวา และเทคนิคหาลิมิตรูป 0/0',
  },
  {
    id: 'm-continuity',
    subjectId: 'math',
    unit: 'แคลคูลัสเบื้องต้น',
    title: 'ความต่อเนื่องของฟังก์ชัน',
    minutes: 20,
    summary: 'เงื่อนไขความต่อเนื่องและการหาค่าคงที่ในฟังก์ชันเป็นช่วง',
  },
  {
    id: 'm-derivative',
    subjectId: 'math',
    unit: 'แคลคูลัสเบื้องต้น',
    title: 'อนุพันธ์จากนิยาม',
    minutes: 30,
    summary: 'อนุพันธ์ในฐานะความชันของเส้นสัมผัส และสูตรที่ใช้บ่อย',
  },
  {
    id: 'm-chain',
    subjectId: 'math',
    unit: 'แคลคูลัสเบื้องต้น',
    title: 'กฎลูกโซ่ (Chain Rule)',
    minutes: 35,
    summary: 'หาอนุพันธ์ของฟังก์ชันประกอบโดยไม่ต้องกระจาย',
  },
  {
    id: 'm-extrema',
    subjectId: 'math',
    unit: 'แคลคูลัสเบื้องต้น',
    title: 'ค่าสูงสุดและค่าต่ำสุด',
    minutes: 40,
    summary: 'จุดวิกฤต การทดสอบด้วยอนุพันธ์อันดับสอง และโจทย์ประยุกต์',
  },
  {
    id: 'p-projectile',
    subjectId: 'physics',
    unit: 'การเคลื่อนที่แนวโค้ง',
    title: 'การเคลื่อนที่แบบโพรเจกไทล์',
    minutes: 30,
    summary: 'แยกการเคลื่อนที่สองแนว และหาระยะตกไกลสุด',
  },
  {
    id: 'p-circular',
    subjectId: 'physics',
    unit: 'การเคลื่อนที่แนวโค้ง',
    title: 'การเคลื่อนที่แบบวงกลม',
    minutes: 25,
    summary: 'ความเร่งและแรงสู่ศูนย์กลาง กับตัวอย่างรถเลี้ยวโค้ง',
  },
  {
    id: 'p-shm',
    subjectId: 'physics',
    unit: 'การเคลื่อนที่แนวโค้ง',
    title: 'ฮาร์มอนิกอย่างง่าย',
    minutes: 30,
    summary: 'แรงดึงกลับ และคาบของสปริงกับลูกตุ้ม',
  },
  {
    id: 'c-equilibrium',
    subjectId: 'chemistry',
    unit: 'สมดุลเคมี',
    title: 'สมดุลเคมีและค่าคงที่สมดุล',
    minutes: 30,
    summary: 'สมดุลพลวัต การเขียน Kc และการตีความค่า K',
  },
  {
    id: 'c-lechatelier',
    subjectId: 'chemistry',
    unit: 'สมดุลเคมี',
    title: 'หลักของเลอชาเตอลิเอ',
    minutes: 25,
    summary: 'ระบบสมดุลตอบสนองต่อความเข้มข้น ความดัน และอุณหภูมิอย่างไร',
  },
  {
    id: 'c-acidbase',
    subjectId: 'chemistry',
    unit: 'กรด–เบส',
    title: 'กรด–เบส และค่า pH',
    minutes: 30,
    summary: 'นิยามเบรินสเตด–ลาวรี และการคำนวณ pH',
  },
  {
    id: 'e-perfect',
    subjectId: 'english',
    unit: 'Grammar in context',
    title: 'Present Perfect vs Past Simple',
    minutes: 20,
    summary: 'เลือก tense ให้ถูกจากบริบทของเวลา',
  },
  {
    id: 'e-conditionals',
    subjectId: 'english',
    unit: 'Grammar in context',
    title: 'Conditional Sentences',
    minutes: 25,
    summary: 'If-clause ทั้งสี่แบบ และความหมายที่ต่างกัน',
  },
  {
    id: 'e-inference',
    subjectId: 'english',
    unit: 'Reading skills',
    title: 'Reading: Inference Questions',
    minutes: 20,
    summary: 'ตอบคำถามที่ต้องอนุมานจากหลักฐานในบทความ',
  },
  {
    id: 'cs-recursion',
    subjectId: 'computing',
    unit: 'อัลกอริทึม',
    title: 'Recursion ใน Python',
    minutes: 30,
    summary: 'base case, recursive case และกับดักที่พบบ่อย',
  },
  {
    id: 'cs-sorting',
    subjectId: 'computing',
    unit: 'อัลกอริทึม',
    title: 'อัลกอริทึมการเรียงลำดับ',
    minutes: 30,
    summary: 'Bubble sort, merge sort และการเลือกใช้',
  },
  {
    id: 'cs-bigo',
    subjectId: 'computing',
    unit: 'อัลกอริทึม',
    title: 'Big-O เบื้องต้น',
    minutes: 20,
    summary: 'วัดการเติบโตของเวลาทำงานเมื่อข้อมูลใหญ่ขึ้น',
  },
];

/** The lessons that ship with the app follow the ม.4–ม.6 curriculum. */
const builtIn: Lesson[] = meta.map((m) => ({ ...m, sections: sectionsFor(m.id) }));

/** What a student in this grade studies: the built-in lessons for ม.4–ม.6, then the lessons Claude wrote for them. */
export function lessonsFor(grade: Grade): Lesson[] {
  return [...(levelOf(grade) === 'upper' ? builtIn : []), ...myLessonsStore.get()];
}

export function getLesson(id: string): Lesson {
  const lesson = builtIn.find((l) => l.id === id) ?? myLessonsStore.get().find((l) => l.id === id);
  if (!lesson) throw new Error(`Unknown lesson: ${id}`);
  return lesson;
}

export function lessonsBySubject(grade: Grade, subjectId: SubjectId): Lesson[] {
  return lessonsFor(grade).filter((l) => l.subjectId === subjectId);
}
