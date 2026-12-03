import { BookOpenText, Footprints, ListChecks, PencilLine, type LucideIcon } from 'lucide-react';
import type { LearningMode } from './types';

export const modes: Record<LearningMode, { label: string; description: string; icon: LucideIcon }> = {
  explain: { label: 'อธิบาย', description: 'อธิบายละเอียด พร้อมตัวอย่าง', icon: BookOpenText },
  guide: { label: 'ทีละขั้น', description: 'ใบ้ทีละขั้นให้คิดเอง ไม่เฉลยทันที', icon: Footprints },
  practice: { label: 'ฝึกโจทย์', description: 'สร้างโจทย์ให้ลองทำ แล้วตรวจให้', icon: PencilLine },
  summary: { label: 'สรุป', description: 'สรุปสั้น ๆ สำหรับทบทวน', icon: ListChecks },
};

export const modeOrder: LearningMode[] = ['explain', 'guide', 'practice', 'summary'];
