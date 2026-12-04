import { levelOf, type Grade, type Level } from '../data/grades';
import type { SubjectId } from '../data/types';

export type ExamPresetId =
  | 'a-level-math1'
  | 'a-level-physics'
  | 'a-level-chemistry'
  | 'a-level-english'
  | 'school-math'
  | 'school-science'
  | 'school-english'
  | 'school-computing';

export interface ExamPreset {
  id: ExamPresetId;
  title: string;
  subjectId: SubjectId;
  /** The school levels it is offered to. */
  levels: Level[];
  /** What kind of paper to write, as the generator reads it. */
  brief: string;
  questionCount: number;
  choices: number;
  minutes: number;
  /** Topics the questions draw from, for the generator. */
  scope: string;
  /** Questions and choices in English, explanations in Thai. */
  english: boolean;
}

const schoolScope = 'สาระที่เรียนในชั้นนี้และชั้นก่อนหน้า ตามหลักสูตรแกนกลางการศึกษาขั้นพื้นฐาน (ฉบับปรับปรุง พ.ศ. 2560)';

/**
 * ม.4–ม.6 practise in the style of the A-Level papers.
 * ป.1–ม.3 take school tests on their own grade's curriculum, four choices like O-NET and school papers.
 */
export const examPresets: ExamPreset[] = [
  {
    id: 'a-level-math1',
    title: 'A-Level คณิตศาสตร์ประยุกต์ 1',
    subjectId: 'math',
    levels: ['upper'],
    brief: 'ข้อสอบปรนัยแนว A-Level คณิตศาสตร์ประยุกต์ 1 ของระบบ TCAS',
    questionCount: 10,
    choices: 5,
    minutes: 30,
    scope: 'เซต ตรรกศาสตร์ จำนวนจริง ฟังก์ชัน เลขยกกำลังและลอการิทึม ตรีโกณมิติ เมทริกซ์ เวกเตอร์ จำนวนเชิงซ้อน ลำดับและอนุกรม แคลคูลัสเบื้องต้น ความน่าจะเป็น สถิติ',
    english: false,
  },
  {
    id: 'a-level-physics',
    title: 'A-Level ฟิสิกส์',
    subjectId: 'physics',
    levels: ['upper'],
    brief: 'ข้อสอบปรนัยแนว A-Level ฟิสิกส์ ของระบบ TCAS',
    questionCount: 10,
    choices: 5,
    minutes: 30,
    scope:
      'การเคลื่อนที่แนวตรงและแนวโค้ง แรงและกฎของนิวตัน งานและพลังงาน โมเมนตัม การเคลื่อนที่แบบฮาร์มอนิกอย่างง่าย คลื่น เสียง แสง ไฟฟ้าและแม่เหล็ก ความร้อนและแก๊ส ฟิสิกส์อะตอมและนิวเคลียร์',
    english: false,
  },
  {
    id: 'a-level-chemistry',
    title: 'A-Level เคมี',
    subjectId: 'chemistry',
    levels: ['upper'],
    brief: 'ข้อสอบปรนัยแนว A-Level เคมี ของระบบ TCAS',
    questionCount: 10,
    choices: 5,
    minutes: 30,
    scope: 'อะตอมและตารางธาตุ พันธะเคมี โมลและปริมาณสารสัมพันธ์ สารละลาย แก๊ส อัตราการเกิดปฏิกิริยา สมดุลเคมี กรด–เบส ไฟฟ้าเคมี เคมีอินทรีย์ พอลิเมอร์',
    english: false,
  },
  {
    id: 'a-level-english',
    title: 'A-Level ภาษาอังกฤษ',
    subjectId: 'english',
    levels: ['upper'],
    brief: 'ข้อสอบปรนัยแนว A-Level ภาษาอังกฤษ ของระบบ TCAS',
    questionCount: 10,
    choices: 5,
    minutes: 15,
    scope:
      'conversation completion, vocabulary in context, grammar and sentence structure, short reading passages with comprehension questions',
    english: true,
  },
  {
    id: 'school-math',
    title: 'แบบทดสอบคณิตศาสตร์',
    subjectId: 'math',
    levels: ['primary', 'lower'],
    brief: 'แบบทดสอบปรนัยวิชาคณิตศาสตร์',
    questionCount: 10,
    choices: 4,
    minutes: 20,
    scope: schoolScope,
    english: false,
  },
  {
    id: 'school-science',
    title: 'แบบทดสอบวิทยาศาสตร์',
    subjectId: 'science',
    levels: ['primary', 'lower'],
    brief: 'แบบทดสอบปรนัยวิชาวิทยาศาสตร์',
    questionCount: 10,
    choices: 4,
    minutes: 20,
    scope: schoolScope,
    english: false,
  },
  {
    id: 'school-english',
    title: 'แบบทดสอบภาษาอังกฤษ',
    subjectId: 'english',
    levels: ['primary', 'lower'],
    brief: 'แบบทดสอบปรนัยวิชาภาษาอังกฤษ',
    questionCount: 10,
    choices: 4,
    minutes: 20,
    scope: schoolScope,
    english: true,
  },
  {
    id: 'school-computing',
    title: 'แบบทดสอบวิทยาการคำนวณ',
    subjectId: 'computing',
    levels: ['primary', 'lower'],
    brief: 'แบบทดสอบปรนัยวิชาวิทยาการคำนวณ',
    questionCount: 10,
    choices: 4,
    minutes: 20,
    scope: schoolScope,
    english: false,
  },
];

export function getPreset(id: ExamPresetId): ExamPreset {
  const preset = examPresets.find((p) => p.id === id);
  if (!preset) throw new Error(`Unknown exam preset: ${id}`);
  return preset;
}

/** The papers a student in this grade can practise. */
export function examPresetsFor(grade: Grade): ExamPreset[] {
  const level = levelOf(grade);
  return examPresets.filter((p) => p.levels.includes(level));
}
