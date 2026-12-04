import type { SubjectId } from '../data/types';

export type ExamPresetId = 'a-level-math1' | 'a-level-physics' | 'a-level-chemistry' | 'a-level-english';

export interface ExamPreset {
  id: ExamPresetId;
  title: string;
  subjectId: SubjectId;
  questionCount: number;
  minutes: number;
  /** Topics the questions draw from, for the generator. */
  scope: string;
  /** Questions and choices in English, explanations in Thai. */
  english: boolean;
}

/** Practice sets in the style of the A-Level papers, matched to the subjects Muay teaches. */
export const examPresets: ExamPreset[] = [
  {
    id: 'a-level-math1',
    title: 'A-Level คณิตศาสตร์ประยุกต์ 1',
    subjectId: 'math',
    questionCount: 10,
    minutes: 30,
    scope: 'เซต ตรรกศาสตร์ จำนวนจริง ฟังก์ชัน เลขยกกำลังและลอการิทึม ตรีโกณมิติ เมทริกซ์ เวกเตอร์ จำนวนเชิงซ้อน ลำดับและอนุกรม แคลคูลัสเบื้องต้น ความน่าจะเป็น สถิติ',
    english: false,
  },
  {
    id: 'a-level-physics',
    title: 'A-Level ฟิสิกส์',
    subjectId: 'physics',
    questionCount: 10,
    minutes: 30,
    scope:
      'การเคลื่อนที่แนวตรงและแนวโค้ง แรงและกฎของนิวตัน งานและพลังงาน โมเมนตัม การเคลื่อนที่แบบฮาร์มอนิกอย่างง่าย คลื่น เสียง แสง ไฟฟ้าและแม่เหล็ก ความร้อนและแก๊ส ฟิสิกส์อะตอมและนิวเคลียร์',
    english: false,
  },
  {
    id: 'a-level-chemistry',
    title: 'A-Level เคมี',
    subjectId: 'chemistry',
    questionCount: 10,
    minutes: 30,
    scope: 'อะตอมและตารางธาตุ พันธะเคมี โมลและปริมาณสารสัมพันธ์ สารละลาย แก๊ส อัตราการเกิดปฏิกิริยา สมดุลเคมี กรด–เบส ไฟฟ้าเคมี เคมีอินทรีย์ พอลิเมอร์',
    english: false,
  },
  {
    id: 'a-level-english',
    title: 'A-Level ภาษาอังกฤษ',
    subjectId: 'english',
    questionCount: 10,
    minutes: 15,
    scope:
      'conversation completion, vocabulary in context, grammar and sentence structure, short reading passages with comprehension questions',
    english: true,
  },
];

export function getPreset(id: ExamPresetId): ExamPreset {
  const preset = examPresets.find((p) => p.id === id);
  if (!preset) throw new Error(`Unknown exam preset: ${id}`);
  return preset;
}
