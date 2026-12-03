import { replyFor } from './replies';
import type { Conversation, LearningMode, Message } from './types';
import type { SubjectId } from '../data/types';

const at = (hoursAgo: number, minutes = 0) => new Date(Date.now() - hoursAgo * 3_600_000 + minutes * 60_000).toISOString();

function exchange(
  id: string,
  subjectId: SubjectId,
  question: string,
  hoursAgo: number,
  mode: LearningMode = 'explain',
  variant = 0,
): Message[] {
  const base = { attachments: [], subjectId, mode, variant, stopped: false };
  return [
    { ...base, id: `${id}-q`, role: 'user', content: question, createdAt: at(hoursAgo) },
    { ...base, id: `${id}-a`, role: 'assistant', content: replyFor(subjectId, mode, variant), createdAt: at(hoursAgo, 1) },
  ];
}

function conversation(id: string, title: string, subjectId: SubjectId, messages: Message[]): Conversation {
  return {
    id,
    title,
    subjectId,
    mode: messages[0].mode,
    createdAt: messages[0].createdAt,
    updatedAt: messages.at(-1)!.createdAt,
    messages,
  };
}

/** A few realistic past sessions so history and search have something to show on first launch. */
export function seedConversations(): Conversation[] {
  return [
    conversation('seed-chain', 'กฎลูกโซ่ใช้ตอนไหน', 'math', exchange('c1', 'math', 'กฎลูกโซ่ใช้ตอนไหน แล้วดิฟ (3x²+1)^5 ยังไง', 3)),
    conversation('seed-projectile', 'ทำไมขว้างที่ 45 องศาถึงไกลที่สุด', 'physics', exchange('p1', 'physics', 'ทำไมขว้างที่ 45 องศาถึงไกลที่สุด', 22)),
    conversation(
      'seed-fib',
      'Fibonacci แบบ recursion ช้ามาก',
      'computing',
      exchange('r1', 'computing', 'ทำไม fibonacci แบบ recursion ถึงช้ามาก แก้ยังไงดี', 50),
    ),
    conversation('seed-conditionals', 'Second กับ Third conditional', 'english', [
      ...exchange('e1', 'english', 'Second conditional กับ third ต่างกันยังไง', 98),
      ...exchange('e2', 'english', 'มีทริกจำง่าย ๆ ไหม แล้ว mixed conditional คืออะไร', 97, 'explain', 1),
    ]),
    conversation(
      'seed-equilibrium',
      'สรุปเลอชาเตอลิเอ',
      'chemistry',
      exchange('k1', 'chemistry', 'สรุปหลักของเลอชาเตอลิเอสั้น ๆ ก่อนสอบ', 24 * 8, 'summary'),
    ),
  ];
}
