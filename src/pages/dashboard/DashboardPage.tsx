import { ArrowUp, Flame, MessagesSquare, Play } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LessonList, LessonRow } from '../../components/lessons/LessonRow';
import { Page, Section } from '../../components/layout/Page';
import { Markdown } from '../../components/markdown/Markdown';
import { ScheduleList } from '../../components/schedule/ScheduleList';
import { ButtonLink } from '../../components/ui/Button';
import { Progress } from '../../components/ui/Progress';
import { SubjectMark } from '../../components/ui/SubjectMark';
import { fetchDashboard, type DashboardData, type SubjectProgress } from '../../data/api';
import type { LessonWithProgress } from '../../data/types';
import { formatDay, formatMinutes, greeting } from '../../lib/format';
import { useAsync } from '../../lib/useAsync';
import { DashboardSkeleton } from './DashboardSkeleton';
import styles from './Dashboard.module.css';

export function DashboardPage() {
  const data = useAsync(fetchDashboard, []);
  return <Page>{data ? <Dashboard data={data} /> : <DashboardSkeleton />}</Page>;
}

function Dashboard({ data }: { data: DashboardData }) {
  const { student } = data;
  const now = new Date();
  return (
    <>
      <header className={styles.greeting}>
        <div>
          <p className={styles.date}>{formatDay(now)}</p>
          <h1 className={styles.hello}>
            {greeting(now)}, {student.nickname}
          </h1>
          <div className={styles.goal}>
            <span>
              สัปดาห์นี้เรียนไป {formatMinutes(student.minutesThisWeek)} จากเป้า {formatMinutes(data.weeklyGoalMinutes)}
            </span>
            <Progress className={styles.goalBar} value={student.minutesThisWeek / data.weeklyGoalMinutes} label="เป้าหมายรายสัปดาห์" />
            <span className={styles.separator} aria-hidden />
            <span className={styles.streak}>
              <Flame aria-hidden />
              เรียนต่อเนื่อง {student.streakDays} วัน
            </span>
          </div>
        </div>
        <AskMuay />
      </header>

      <Section title="เรียนต่อจากครั้งก่อน">
        <ContinueLearning lesson={data.continueLesson} />
      </Section>

      <div className={styles.columns}>
        <div>
          <Section title="บทเรียนล่าสุด" action={{ to: '/lessons', label: 'บทเรียนทั้งหมด' }}>
            <LessonList>
              {data.recent.map((lesson) => (
                <LessonRow key={lesson.id} lesson={lesson} trailing="opened" />
              ))}
            </LessonList>
          </Section>
          <Section title="ความก้าวหน้ารายวิชา">
            <SubjectProgressList subjects={data.subjects} />
          </Section>
        </div>
        <Section title="ตารางเรียนถัดไป" action={{ to: '/schedule', label: 'ดูตาราง' }} className={styles.schedule}>
          <ScheduleList items={data.upcoming} now={now} />
        </Section>
      </div>
    </>
  );
}

function AskMuay() {
  const [text, setText] = useState('');
  const navigate = useNavigate();
  return (
    <form
      className={styles.ask}
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        navigate('/tutor', { state: { prompt: text.trim() } });
      }}
    >
      <MessagesSquare aria-hidden size={18} color="var(--color-text-tertiary)" />
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder="ถามหมวยเรื่องที่ยังไม่เข้าใจ…" aria-label="ถามหมวย" />
      <button type="submit" className={styles.askSubmit} disabled={!text.trim()} aria-label="ส่งคำถาม">
        <ArrowUp aria-hidden />
      </button>
    </form>
  );
}

function ContinueLearning({ lesson }: { lesson: LessonWithProgress }) {
  const total = lesson.sections.length;
  const done = lesson.progress.completedSections;
  const next = lesson.sections[Math.min(done, total - 1)];
  const remaining = Math.round(lesson.minutes * (1 - lesson.ratio));

  return (
    <article className={styles.continue}>
      <div className={styles.continueMain}>
        <div className={styles.eyebrow}>
          <SubjectMark subjectId={lesson.subjectId} />
          <span aria-hidden>·</span>
          <span>{lesson.unit}</span>
        </div>
        <h3 className={styles.lessonTitle}>{lesson.title}</h3>
        <p className={styles.lessonSummary}>{lesson.summary}</p>
        <div className={styles.continueProgress}>
          <Progress value={lesson.ratio} label={`ความคืบหน้า ${lesson.title}`} />
          <span className="tabular">
            {done}/{total} ส่วน · เหลือประมาณ {remaining} นาที
          </span>
        </div>
        <div className={styles.actions}>
          <ButtonLink to={`/lessons/${lesson.id}`} variant="primary" icon={<Play />}>
            เรียนต่อ
          </ButtonLink>
          <ButtonLink
            to="/tutor"
            state={{ prompt: `ช่วยอธิบายเรื่อง${lesson.title}อีกครั้ง พร้อมตัวอย่าง`, subjectId: lesson.subjectId }}
            variant="ghost"
            icon={<MessagesSquare />}
          >
            ถามหมวยเรื่องนี้
          </ButtonLink>
        </div>
      </div>
      <div className={styles.preview} aria-label="ตัวอย่างส่วนถัดไป">
        <p className={styles.previewLabel}>ส่วนถัดไป</p>
        <h4 className={styles.previewTitle}>{next.title}</h4>
        <Markdown className={styles.previewBody}>{next.body}</Markdown>
      </div>
    </article>
  );
}

function SubjectProgressList({ subjects }: { subjects: SubjectProgress[] }) {
  return (
    <ul className={styles.subjects}>
      {subjects.map((s) => (
        <li key={s.id} className={styles.subject}>
          <span className={styles.subjectName}>
            <SubjectMark subjectId={s.id} />
            {s.focus && <span className={styles.focus}>เน้น</span>}
          </span>
          <Progress className={styles.subjectBar} value={s.completedUnits / s.totalUnits} label={`ความก้าวหน้า ${s.name}`} tone="neutral" />
          <span className={`${styles.subjectCount} tabular`}>
            {s.completedUnits}/{s.totalUnits} หน่วย
          </span>
          <span className={styles.subjectCurrent}>กำลังเรียน: {s.currentUnit}</span>
        </li>
      ))}
    </ul>
  );
}
