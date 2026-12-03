import { CircleCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getSubject } from '../../data/subjects';
import type { LessonWithProgress } from '../../data/types';
import { formatRelative } from '../../lib/format';
import { Progress } from '../ui/Progress';
import { SubjectMark } from '../ui/SubjectMark';
import styles from './LessonRow.module.css';

export function LessonList({ children }: { children: React.ReactNode }) {
  return <ul className={styles.list}>{children}</ul>;
}

function Status({ lesson }: { lesson: LessonWithProgress }) {
  if (lesson.status === 'completed') {
    return (
      <span className={`${styles.status} ${styles.done}`}>
        <CircleCheck aria-hidden />
        เรียนจบแล้ว
      </span>
    );
  }
  if (lesson.status === 'not-started') return <span className={styles.status}>ยังไม่เริ่ม</span>;
  return (
    <span className={styles.status}>
      <Progress className={styles.bar} value={lesson.ratio} label={`ความคืบหน้า ${lesson.title}`} />
      <span className="tabular">{Math.round(lesson.ratio * 100)}%</span>
    </span>
  );
}

/** One lesson in a list. `trailing` picks the right-hand column: when it was last opened, or its length. */
export function LessonRow({ lesson, trailing }: { lesson: LessonWithProgress; trailing: 'opened' | 'duration' }) {
  return (
    <li className={styles.item}>
      <Link to={`/lessons/${lesson.id}`} className={styles.row}>
        <SubjectMark subjectId={lesson.subjectId} showName={false} />
        <span className={styles.text}>
          <span className={styles.title}>{lesson.title}</span>
          <span className={styles.meta}>
            {getSubject(lesson.subjectId).name} · {lesson.unit}
          </span>
        </span>
        <Status lesson={lesson} />
        <span className={styles.trailing}>
          {trailing === 'opened' ? lesson.progress.lastOpenedAt && formatRelative(lesson.progress.lastOpenedAt) : `${lesson.minutes} นาที`}
        </span>
      </Link>
    </li>
  );
}
