import { ArrowUpRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SubjectMark } from '../../components/ui/SubjectMark';
import { student } from '../../data/student';
import type { SubjectId } from '../../data/types';
import { greeting } from '../../lib/format';
import { Mascot } from '../../mascot/Mascot';
import { modes } from '../../tutor/modes';
import type { LearningMode } from '../../tutor/types';
import styles from './Tutor.module.css';

export interface Suggestion {
  text: string;
  subjectId: SubjectId;
  mode: LearningMode;
}

/** Drawn from what the student is studying this week. */
const suggestions: Suggestion[] = [
  { text: 'อธิบายกฎลูกโซ่อีกครั้ง พร้อมตัวอย่างที่ต่างจากในบทเรียน', subjectId: 'math', mode: 'explain' },
  { text: 'ทำไมขว้างที่มุม 45° ถึงได้ระยะไกลที่สุด', subjectId: 'physics', mode: 'guide' },
  { text: 'ขอโจทย์ Conditionals ให้ลองทำ 4 ข้อ', subjectId: 'english', mode: 'practice' },
  { text: 'สรุปหลักของเลอชาเตอลิเอสั้น ๆ ก่อนสอบ', subjectId: 'chemistry', mode: 'summary' },
];

export function EmptyState({ onPick }: { onPick: (s: Suggestion) => void }) {
  const [waving, setWaving] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setWaving(false), 2600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={styles.empty}>
      <div className={styles.emptyInner}>
        <Mascot framing="portrait" expression={waving ? 'wave' : 'idle'} label="หมวยโบกมือทักทาย" className={styles.emptyMascot} />
        <h2 className={styles.emptyTitle}>
          {greeting()}, {student.nickname}
        </h2>
        <p className={styles.emptyLead}>วันนี้อยากให้หมวยช่วยเรื่องไหน พิมพ์ถามได้เลย หรือเริ่มจากเรื่องที่กำลังเรียนอยู่</p>
        <ul className={styles.suggestions}>
          {suggestions.map((s) => (
            <li key={s.text}>
              <button type="button" className={styles.suggestion} onClick={() => onPick(s)}>
                <SubjectMark subjectId={s.subjectId} showName={false} />
                <span className={styles.suggestionText}>{s.text}</span>
                <span className={styles.suggestionMode}>{modes[s.mode].label}</span>
                <ArrowUpRight aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
