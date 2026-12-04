import { getSample } from '../lib/claude';
import { createPersistentStore } from '../lib/store';
import { levelGuidance, levelOf } from './grades';
import { getSubject } from './subjects';
import type { Lesson, Profile, SubjectId } from './types';

/** Lessons Claude wrote at the student's request, oldest first. */
export const myLessonsStore = createPersistentStore<Lesson[]>('myLessons', []);

/** Claude's reply did not hold a usable lesson. */
export class InvalidLessonError extends Error {
  constructor(detail: string) {
    super(`Generated lesson is invalid: ${detail}`);
    this.name = 'InvalidLessonError';
  }
}

function lessonPrompt(subjectId: SubjectId, topic: string, profile: Profile): string {
  const example = JSON.stringify({ title: '...', unit: '...', summary: '...', minutes: 20, sections: [{ title: '...', body: '...' }] });
  return [
    `เขียนบทเรียนวิชา${getSubject(subjectId).name} เรื่อง "${topic}" สำหรับนักเรียนชั้น ${profile.grade}`,
    'ตามหลักสูตรแกนกลางการศึกษาขั้นพื้นฐาน (ฉบับปรับปรุง พ.ศ. 2560)',
    'กติกา:',
    '- แบ่งเป็น 3–5 ส่วน เรียงจากพื้นฐานไปสู่การนำไปใช้ แต่ละส่วนอ่านจบได้ในไม่กี่นาที',
    '- แต่ละส่วนมีคำอธิบาย ตัวอย่างอย่างน้อยหนึ่งตัวอย่าง และปิดท้ายด้วยคำถามสั้น ๆ ให้ลองคิด',
    `- ${levelGuidance[levelOf(profile.grade)]}`,
    '- ถ้าเรื่องนี้เกินหลักสูตรของชั้นนี้ ให้สอนส่วนที่เหมาะกับชั้นนี้ และบอกไว้ใน summary',
    '- body เป็น Markdown ไม่ต้องใส่ชื่อส่วนซ้ำ คณิตศาสตร์เขียนเป็น LaTeX ในบรรทัดใช้ $...$ สมการแยกบรรทัดให้ขึ้นบรรทัดใหม่ทั้งก่อนและหลัง $$',
    `ตอบเป็น JSON เท่านั้น ในรูปแบบ ${example}`,
    'โดย title คือชื่อบทเรียน unit คือหน่วยการเรียนรู้ที่เรื่องนี้อยู่ summary คือสรุปหนึ่งประโยค และ minutes คือเวลาเรียนโดยประมาณ (10–40 นาที)',
  ].join('\n');
}

function text(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

function parseLesson(value: unknown, id: string, subjectId: SubjectId): Lesson {
  const { title, unit, summary, minutes, sections } = (value ?? {}) as Record<string, unknown>;
  if (!text(title) || !text(unit) || !text(summary)) throw new InvalidLessonError('missing title, unit or summary');
  if (!Number.isInteger(minutes) || (minutes as number) < 5 || (minutes as number) > 60)
    throw new InvalidLessonError('minutes out of range');
  if (!Array.isArray(sections) || sections.length < 2 || sections.length > 6) throw new InvalidLessonError('expected 2–6 sections');
  return {
    id,
    subjectId,
    title,
    unit,
    summary,
    minutes: minutes as number,
    sections: sections.map((s, i) => {
      const section = (s ?? {}) as Record<string, unknown>;
      if (!text(section.title) || !text(section.body)) throw new InvalidLessonError(`section ${i + 1} is malformed`);
      return { id: `${id}-${i + 1}`, title: section.title, body: section.body };
    }),
  };
}

/** Asks Claude to write a lesson on `topic` for the student's grade, and keeps it. */
export async function writeLesson(subjectId: SubjectId, topic: string, profile: Profile, signal: AbortSignal): Promise<Lesson> {
  const sample = await getSample();
  const value = await sample.json(lessonPrompt(subjectId, topic, profile), { cache: false, signal });
  const lesson = parseLesson(value, `my-${crypto.randomUUID()}`, subjectId);
  myLessonsStore.set((all) => [...all, lesson]);
  return lesson;
}

export function isMyLesson(id: string): boolean {
  return myLessonsStore.get().some((l) => l.id === id);
}

export function removeMyLesson(id: string): void {
  myLessonsStore.set((all) => {
    if (!all.some((l) => l.id === id)) throw new Error(`Unknown lesson: ${id}`);
    return all.filter((l) => l.id !== id);
  });
}
