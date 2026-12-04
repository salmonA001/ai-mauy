import type { Profile } from '../data/types';
import { getSample } from '../lib/claude';
import { createPersistentStore } from '../lib/store';
import { getPreset, type ExamPreset, type ExamPresetId } from './presets';

const CHOICES = 5;

export interface ExamQuestion {
  question: string;
  choices: string[];
  /** Index into `choices`. */
  answer: number;
  explanation: string;
}

export interface MockExam {
  id: string;
  presetId: ExamPresetId;
  /** ISO; the timer runs from here. */
  startedAt: string;
  submittedAt: string | null;
  questions: ExamQuestion[];
  answers: (number | null)[];
}

/** Every mock exam the student has taken, newest first. */
export const mockExamsStore = createPersistentStore<MockExam[]>('mockExams', []);

/** Claude's reply did not hold a usable exam. */
export class InvalidExamError extends Error {
  constructor(detail: string) {
    super(`Generated exam is invalid: ${detail}`);
    this.name = 'InvalidExamError';
  }
}

function examPrompt(preset: ExamPreset, profile: Profile): string {
  return [
    `ออกข้อสอบปรนัยแนว ${preset.title} ของระบบ TCAS สำหรับนักเรียนชั้น ${profile.grade} จำนวน ${preset.questionCount} ข้อ`,
    `ขอบเขตเนื้อหา: ${preset.scope}`,
    'กติกา:',
    `- แต่ละข้อมี ${CHOICES} ตัวเลือก และมีคำตอบที่ถูกเพียงข้อเดียว`,
    '- ความยากใกล้เคียงข้อสอบจริง ไล่จากง่ายไปยาก และไม่ซ้ำหัวข้อกันเกินจำเป็น',
    preset.english
      ? '- โจทย์และตัวเลือกเป็นภาษาอังกฤษ คำอธิบายเฉลยเป็นภาษาไทย'
      : '- โจทย์ ตัวเลือก และคำอธิบายเฉลยเป็นภาษาไทย คณิตศาสตร์และสูตรเขียนเป็น LaTeX ใน $...$',
    '- คำอธิบายเฉลยบอกวิธีคิดสั้น ๆ และเหตุผลที่ตัวเลือกอื่นผิดเมื่อจำเป็น',
    '- คิดคำตอบของทุกข้อให้ถูกต้องก่อนตอบ',
    `ตอบเป็น JSON เท่านั้น ในรูปแบบ {"questions":[{"question":"...","choices":["...","...","...","...","..."],"answer":0,"explanation":"..."}]}`,
    `โดย answer คือตำแหน่งของตัวเลือกที่ถูก นับจาก 0 ถึง ${CHOICES - 1}`,
  ].join('\n');
}

function parseQuestions(value: unknown, count: number): ExamQuestion[] {
  const questions = (value as { questions?: unknown } | null)?.questions;
  if (!Array.isArray(questions) || questions.length !== count) throw new InvalidExamError(`expected ${count} questions`);
  return questions.map((q, i) => {
    const { question, choices, answer, explanation } = (q ?? {}) as Record<string, unknown>;
    const valid =
      typeof question === 'string' &&
      Array.isArray(choices) &&
      choices.length === CHOICES &&
      choices.every((c) => typeof c === 'string') &&
      Number.isInteger(answer) &&
      (answer as number) >= 0 &&
      (answer as number) < CHOICES &&
      typeof explanation === 'string';
    if (!valid) throw new InvalidExamError(`question ${i + 1} is malformed`);
    return { question, choices, answer, explanation } as ExamQuestion;
  });
}

/** Asks Claude for a fresh set of questions and starts the exam's timer. */
export async function generateExam(presetId: ExamPresetId, profile: Profile, signal: AbortSignal): Promise<MockExam> {
  const preset = getPreset(presetId);
  const sample = await getSample();
  const value = await sample.json(examPrompt(preset, profile), { cache: false, signal });
  const questions = parseQuestions(value, preset.questionCount);
  const exam: MockExam = {
    id: crypto.randomUUID(),
    presetId,
    startedAt: new Date().toISOString(),
    submittedAt: null,
    questions,
    answers: questions.map(() => null),
  };
  mockExamsStore.set((all) => [exam, ...all]);
  return exam;
}

function update(id: string, change: (exam: MockExam) => MockExam): void {
  mockExamsStore.set((all) => {
    if (!all.some((e) => e.id === id)) throw new Error(`Unknown mock exam: ${id}`);
    return all.map((e) => (e.id === id ? change(e) : e));
  });
}

export function chooseAnswer(id: string, question: number, choice: number): void {
  update(id, (e) => {
    if (e.submittedAt) throw new Error('Exam already submitted');
    return { ...e, answers: e.answers.map((a, i) => (i === question ? choice : a)) };
  });
}

export function submitExam(id: string): void {
  update(id, (e) => (e.submittedAt ? e : { ...e, submittedAt: new Date().toISOString() }));
}

export function deadlineOf(exam: MockExam): Date {
  return new Date(new Date(exam.startedAt).getTime() + getPreset(exam.presetId).minutes * 60_000);
}

export function scoreOf(exam: MockExam): number {
  return exam.questions.filter((q, i) => exam.answers[i] === q.answer).length;
}
