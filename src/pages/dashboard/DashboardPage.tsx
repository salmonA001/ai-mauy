import { ArrowUp, Flame, GraduationCap, MessagesSquare, PenLine, Play } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LessonList, LessonRow } from '../../components/lessons/LessonRow';
import { Page, Section } from '../../components/layout/Page';
import { Markdown } from '../../components/markdown/Markdown';
import { ScheduleList } from '../../components/schedule/ScheduleList';
import { ButtonLink } from '../../components/ui/Button';
import { Progress } from '../../components/ui/Progress';
import { SubjectMark } from '../../components/ui/SubjectMark';
import { fetchDashboard, type DashboardData, type SubjectProgress } from '../../data/api';
import { daysUntil, type TcasDate } from '../../data/tcas';
import type { Grade } from '../../data/grades';
import type { LessonWithProgress } from '../../data/types';
import { cx } from '../../lib/cx';
import { formatDay, formatMinutes, greeting } from '../../lib/format';
import { useAsync } from '../../lib/useAsync';
import { DashboardSkeleton } from './DashboardSkeleton';
import styles from './Dashboard.module.css';

export function DashboardPage() {
  const data = useAsync(fetchDashboard, []);
  return <Page>{data ? <Dashboard data={data} /> : <DashboardSkeleton />}</Page>;
}

function Dashboard({ data }: { data: DashboardData }) {
  const now = new Date();
  return (
    <>
      <header className={styles.greeting}>
        <div>
          <p className={styles.date}>{formatDay(now)}</p>
          <h1 className={styles.hello}>
            {greeting(now)}, {data.profile.nickname}
          </h1>
          <div className={styles.goal}>
            <span>
              สัปดาห์นี้เรียนไป {formatMinutes(data.minutesThisWeek)} จากเป้า {formatMinutes(data.weeklyGoalMinutes)}
            </span>
            <Progress className={styles.goalBar} value={data.minutesThisWeek / data.weeklyGoalMinutes} label="เป้าหมายรายสัปดาห์" />
            <span className={styles.separator} aria-hidden />
            <span className={styles.streak}>
              <Flame aria-hidden />
              {data.streakDays > 0 ? `เรียนต่อเนื่อง ${data.streakDays} วัน` : 'เริ่มนับวันเรียนต่อเนื่องได้วันนี้'}
            </span>
          </div>
        </div>
        <AskMuay />
      </header>

      <Section title={data.resuming ? 'เรียนต่อจากครั้งก่อน' : 'บทเรียนถัดไป'}>
        {data.nextLesson ? (
          <ContinueLearning lesson={data.nextLesson} resuming={data.resuming} />
        ) : (
          <FirstLesson grade={data.profile.grade} />
        )}
      </Section>

      <div className={styles.columns}>
        <div>
          <Section title="บทเรียนล่าสุด" action={{ to: '/lessons', label: 'บทเรียนทั้งหมด' }}>
            {data.recent.length > 0 ? (
              <LessonList>
                {data.recent.map((lesson) => (
                  <LessonRow key={lesson.id} lesson={lesson} trailing="opened" />
                ))}
              </LessonList>
            ) : (
              <p className={styles.empty}>บทเรียนที่เปิดอ่านจะแสดงที่นี่</p>
            )}
          </Section>
          <Section title="ความก้าวหน้ารายวิชา">
            <SubjectProgressList subjects={data.subjects} />
          </Section>
        </div>
        <div className={styles.side}>
          {data.nextExam && (
            <Section title="TCAS70" action={{ to: '/exams', label: 'เตรียมสอบ' }}>
              <ExamCountdown date={data.nextExam} now={now} />
            </Section>
          )}
          <Section title="ตารางเรียนถัดไป" action={{ to: '/schedule', label: 'ดูตาราง' }}>
            {data.upcoming.length > 0 ? (
              <ScheduleList items={data.upcoming} now={now} />
            ) : (
              <p className={styles.empty}>
                ยังไม่มีแผนการเรียน <Link to="/schedule">วางแผนในตารางเรียน</Link>
              </p>
            )}
          </Section>
        </div>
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

function ExamCountdown({ date, now }: { date: TcasDate; now: Date }) {
  const days = daysUntil(date.start, now);
  return (
    <Link to="/exams" className={styles.exam}>
      <GraduationCap aria-hidden />
      <span className={styles.examText}>
        <span className={styles.examTitle}>{date.title}</span>
        <span className={styles.examWhen}>{days > 0 ? `อีก ${days} วัน · ${formatDay(date.start)}` : 'วันนี้'}</span>
      </span>
    </Link>
  );
}

function ContinueLearning({ lesson, resuming }: { lesson: LessonWithProgress; resuming: boolean }) {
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
            {resuming ? 'เรียนต่อ' : 'เริ่มเรียน'}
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

function FirstLesson({ grade }: { grade: Grade }) {
  return (
    <article className={cx(styles.continue, styles.start)}>
      <div className={styles.continueMain}>
        <p className={styles.eyebrow}>ชั้น {grade}</p>
        <h3 className={styles.lessonTitle}>เริ่มบทเรียนแรกกับหมวย</h3>
        <p className={styles.lessonSummary}>บอกหมวยว่ากำลังเรียนเรื่องอะไรอยู่ หมวยจะเขียนบทเรียนให้ตามหลักสูตรชั้น {grade}</p>
        <div className={styles.actions}>
          <ButtonLink to="/lessons" state={{ write: true }} variant="primary" icon={<PenLine />}>
            ให้หมวยเขียนบทเรียน
          </ButtonLink>
        </div>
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
          <Progress
            className={styles.subjectBar}
            value={s.lessonsTotal > 0 ? s.lessonsDone / s.lessonsTotal : 0}
            label={`ความก้าวหน้า ${s.name}`}
            tone="neutral"
          />
          <span className={`${styles.subjectCount} tabular`}>
            {s.lessonsDone}/{s.lessonsTotal} บท
          </span>
        </li>
      ))}
    </ul>
  );
}
