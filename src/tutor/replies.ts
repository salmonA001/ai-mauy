import type { SubjectId } from '../data/types';
import type { LearningMode, Message } from './types';

const files = import.meta.glob('./replies/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

type Replies = Record<LearningMode, string[]>;

/** Splits a reply file on `<!-- mode -->` markers. A mode may appear several times (alternate phrasings). */
function load(name: string): Replies {
  const raw = files[`./replies/${name}.md`];
  if (raw === undefined) throw new Error(`Missing reply file: ${name}`);
  const replies: Replies = { explain: [], guide: [], practice: [], summary: [] };
  const parts = raw.split(/^<!-- (\w+) -->$/m).slice(1);
  for (let i = 0; i < parts.length; i += 2) {
    replies[parts[i] as LearningMode].push(parts[i + 1].trim());
  }
  if (replies.explain.length === 0) throw new Error(`Reply file ${name} needs at least one explain section`);
  return replies;
}

interface Topic {
  subjectId: SubjectId;
  pattern: RegExp;
  replies: Replies;
}

const topics: Topic[] = [
  { subjectId: 'math', pattern: /ลูกโซ่|chain|อนุพันธ์|ดิฟ|diff|derivative|ลิมิต|limit|แคลคูลัส/i, replies: load('chain-rule') },
  { subjectId: 'physics', pattern: /โพรเจกไทล์|projectile|ขว้าง|โยน|45\s*(°|องศา)|ระยะไกล/i, replies: load('projectile') },
  { subjectId: 'chemistry', pattern: /เลอชาเตอลิเอ|chatelier|สมดุล|equilibrium|แอมโมเนีย/i, replies: load('le-chatelier') },
  { subjectId: 'computing', pattern: /recursi|เรียกซ้ำ|fibonacci|ฟีโบนัชชี|factorial|แฟกทอเรียล|python|โค้ด/i, replies: load('recursion') },
  { subjectId: 'english', pattern: /conditional|if[- ]clause|tense|grammar|ไวยากรณ์/i, replies: load('conditionals') },
];

const general = load('general');
const attachmentOnly = load('attachment');

const pick = (list: string[], variant: number) => list[variant % list.length];

/**
 * Chooses the reply for the latest student message: by keywords first, then by the selected subject.
 * Modes without a dedicated reply fall back to the explanation.
 */
export function composeReply(
  message: Message,
  subjectId: SubjectId | null,
  mode: LearningMode,
  variant: number,
): { text: string; subjectId: SubjectId | null } {
  const text = message.content.trim();
  if (text === '' && message.attachments.length > 0) {
    return { text: pick(attachmentOnly.explain, variant), subjectId };
  }
  const topic = topics.find((t) => t.pattern.test(text)) ?? topics.find((t) => t.subjectId === subjectId);
  if (!topic) return { text: pick(general.explain, variant), subjectId };
  const list = topic.replies[mode].length > 0 ? topic.replies[mode] : topic.replies.explain;
  return { text: pick(list, variant), subjectId: topic.subjectId };
}

/** Exposed for seeding the demo history with consistent answers. */
export function replyFor(subjectId: SubjectId, mode: LearningMode, variant = 0): string {
  const topic = topics.find((t) => t.subjectId === subjectId);
  if (!topic) throw new Error(`No topic for subject ${subjectId}`);
  return pick(topic.replies[mode], variant);
}
