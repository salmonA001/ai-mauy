import { ArrowUpRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SubjectMark } from '../../components/ui/SubjectMark';
import { useProfile } from '../../data/profile';
import { allLessonsWithProgress } from '../../data/progress';
import type { Profile, SubjectId } from '../../data/types';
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

const prompts: Record<LearningMode, (title: string) => string> = {
  explain: (title) => `อธิบายเรื่อง${title} พร้อมตัวอย่าง`,
  guide: (title) => `พาคิดโจทย์เรื่อง${title} ทีละขั้น`,
  practice: (title) => `ขอโจทย์เรื่อง${title} ให้ลองทำ 3 ข้อ`,
  summary: (title) => `สรุปเรื่อง${title} สั้น ๆ สำหรับทบทวน`,
};
const modeCycle: LearningMode[] = ['explain', 'guide', 'practice', 'summary'];

/** Lessons the student is in the middle of, then the next ones in their focus subjects. */
function suggestionsFor(profile: Profile): Suggestion[] {
  const lessons = allLessonsWithProgress();
  const inProgress = lessons.filter((l) => l.status === 'in-progress');
  const upNext = profile.focusSubjects.flatMap((id) => lessons.find((l) => l.subjectId === id && l.status === 'not-started') ?? []);
  return [...inProgress, ...upNext].slice(0, 4).map((lesson, i) => {
    const mode = modeCycle[i % modeCycle.length];
    return { text: prompts[mode](lesson.title), subjectId: lesson.subjectId, mode };
  });
}

export function EmptyState({ onPick }: { onPick: (s: Suggestion) => void }) {
  const [waving, setWaving] = useState(true);
  const profile = useProfile();
  const suggestions = suggestionsFor(profile);

  useEffect(() => {
    const timer = setTimeout(() => setWaving(false), 2600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={styles.empty}>
      <div className={styles.emptyInner}>
        <Mascot framing="portrait" expression={waving ? 'wave' : 'idle'} label="หมวยโบกมือทักทาย" className={styles.emptyMascot} />
        <h2 className={styles.emptyTitle}>
          {greeting()}, {profile.nickname}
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
