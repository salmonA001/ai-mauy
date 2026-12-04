import { levelGuidance, levelNames, levelOf } from '../data/grades';
import { getSubject } from '../data/subjects';
import type { Profile, SubjectId } from '../data/types';
import { getSample } from '../lib/claude';
import { imageFile } from './attachments';
import type { LearningMode, Message, TutorService } from './types';

const modeInstructions: Record<LearningMode, string> = {
  explain: 'อธิบายละเอียดทีละประเด็น พร้อมตัวอย่างอย่างน้อยหนึ่งตัวอย่าง แล้วปิดท้ายด้วยคำถามสั้น ๆ ให้ลองคิดต่อ',
  guide: 'ห้ามเฉลยคำตอบสุดท้ายทันที ใบ้ทีละขั้นและถามคำถามนำทีละข้อ รอให้นักเรียนตอบก่อนไปขั้นต่อไป เฉลยเมื่อนักเรียนขอหรือทำถูกแล้ว',
  practice: 'สร้างโจทย์ให้ลองทำ 3–5 ข้อ ไล่จากง่ายไปยาก ยังไม่เฉลย เมื่อนักเรียนส่งคำตอบ ให้ตรวจทีละข้อและอธิบายจุดที่ผิด',
  summary: 'สรุปสั้นกระชับเป็นข้อ ๆ เฉพาะสาระสำคัญ สูตร และจุดที่มักพลาด เหมาะสำหรับทบทวนก่อนสอบ',
};

/** Standing instructions, sent as the leading user turn of every call. */
export function tutorInstructions(profile: Profile, subjectId: SubjectId | null, mode: LearningMode): string {
  const level = levelOf(profile.grade);
  return [
    `คุณคือ "หมวย" ติวเตอร์ AI ของนักเรียนไทย กำลังคุยกับ ${profile.nickname} นักเรียนชั้น ${profile.grade} (${levelNames[level]})`,
    `- ตอบเป็นภาษาไทยที่เป็นกันเองและสุภาพ เรียกนักเรียนว่า "${profile.nickname}" แทนตัวเองว่า "หมวย"`,
    `- เน้นให้เข้าใจแนวคิด ไม่ใช่แค่ให้คำตอบ ใช้เนื้อหาและระดับความยากตามหลักสูตรแกนกลางการศึกษาขั้นพื้นฐานของชั้น ${profile.grade}`,
    `- ${levelGuidance[level]}`,
    '- จัดรูปแบบด้วย Markdown ใช้หัวข้อสั้นและลิสต์ โค้ดใส่ใน code fence พร้อมระบุภาษา',
    '- คณิตศาสตร์เขียนเป็น LaTeX: ในบรรทัดใช้ $...$ สมการแยกบรรทัดให้ขึ้นบรรทัดใหม่ทั้งก่อนและหลัง $$',
    '- ถ้าไม่แน่ใจข้อเท็จจริง เช่น วันสอบหรือเกณฑ์คะแนน ให้บอกตรง ๆ และแนะนำให้ตรวจจากประกาศทางการหรือถามครู',
    '- ถ้ามีรูปแนบ ให้อ่านโจทย์จากรูปและเขียนโจทย์ที่อ่านได้สั้น ๆ ก่อนเริ่มอธิบาย',
    `วิชา: ${subjectId ? getSubject(subjectId).name : 'ไม่ได้ระบุ ให้ดูจากคำถาม'}`,
    `วิธีสอน: ${modeInstructions[mode]}`,
  ].join('\n');
}

/** A message as Claude reads it: images become a note (their pixels go in `images`), text files their contents. */
function turnContent(message: Message): string {
  const parts = [message.content];
  for (const a of message.attachments) {
    parts.push(a.kind === 'image' ? `[แนบรูป: ${a.name}]` : `[ไฟล์แนบ: ${a.name}]\n\`\`\`\n${a.text}\n\`\`\``);
  }
  return parts.filter((p) => p.trim() !== '').join('\n\n');
}

/** Muay's answers, written by Claude on the viewer's own account. */
export const claudeTutor: TutorService = {
  async stream({ messages, subjectId, mode, profile }, onText, signal) {
    const last = messages.at(-1);
    if (last?.role !== 'user') throw new Error('Tutor request must end with a student message');
    const sample = await getSample();
    const turns = messages.map((m) => ({ role: m.role, content: turnContent(m) })).filter((t) => t.content !== '');
    const images = last.attachments.flatMap((a) => (a.kind === 'image' ? (imageFile(a.id) ?? []) : []));
    const { text, truncated } = await sample([{ role: 'user', content: tutorInstructions(profile, subjectId, mode) }, ...turns], {
      cache: false,
      signal,
      onText: (update) => onText(update.text),
      ...(images.length > 0 && { images }),
    });
    return { text, truncated };
  },
};
