import { ArrowRight, Check, ChevronRight, CircleCheck, Lock, MessagesSquare, RotateCcw, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Page } from '../../components/layout/Page';
import { Markdown } from '../../components/markdown/Markdown';
import { Button, ButtonLink } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { Progress } from '../../components/ui/Progress';
import { Skeleton } from '../../components/ui/Skeleton';
import { SubjectMark } from '../../components/ui/SubjectMark';
import { fetchLesson } from '../../data/api';
import { lessonsBySubject } from '../../data/lessons';
import { isMyLesson, removeMyLesson } from '../../data/myLessons';
import { useProfile } from '../../data/profile';
import { completeSection, markOpened, progressStore, restartLesson, withProgress } from '../../data/progress';
import { getSubject } from '../../data/subjects';
import { useStudyTimer } from '../../data/useStudyTimer';
import type { Grade } from '../../data/grades';
import type { Lesson, LessonProgress, LessonWithProgress } from '../../data/types';
import { useStore } from '../../lib/store';
import { useAsync } from '../../lib/useAsync';
import { Mascot } from '../../mascot/Mascot';
import styles from './Lesson.module.css';

export function LessonPage() {
  const { lessonId } = useParams() as { lessonId: string };
  const loaded = useAsync(() => fetchLesson(lessonId), [lessonId]);

  useEffect(() => markOpened(lessonId), [lessonId]);
  useStudyTimer();

  return <Page>{loaded ? <LessonReader lessonId={lessonId} /> : <LessonSkeleton />}</Page>;
}

function nextLessonAfter(lesson: Lesson, grade: Grade, all: Record<string, LessonProgress>): LessonWithProgress | undefined {
  const siblings = lessonsBySubject(grade, lesson.subjectId).map((l) => withProgress(l.id, all));
  const index = siblings.findIndex((l) => l.id === lesson.id);
  return [...siblings.slice(index + 1), ...siblings.slice(0, index)].find((l) => l.status !== 'completed');
}

function LessonReader({ lessonId }: { lessonId: string }) {
  const { grade } = useProfile();
  const navigate = useNavigate();
  const progressAll = useStore(progressStore);
  const lesson = withProgress(lessonId, progressAll);
  const subject = getSubject(lesson.subjectId);
  const total = lesson.sections.length;
  const completed = lesson.status === 'completed';
  const current = completed ? total : lesson.progress.completedSections;
  const visible = completed ? total : current + 1;
  const [celebrating, setCelebrating] = useState(false);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const scrollTo = useRef<number | null>(null);
  const next = nextLessonAfter(lesson, grade, progressAll);
  const siblings = lessonsBySubject(grade, lesson.subjectId);

  // After advancing, bring the newly opened section into view
  useEffect(() => {
    if (scrollTo.current === null) return;
    sectionRefs.current[scrollTo.current]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    scrollTo.current = null;
  }, [current]);

  const advance = () => {
    const finished = completeSection(lesson.id);
    if (finished) setCelebrating(true);
    else scrollTo.current = current + 1;
  };

  const askAbout = (topic: string) => ({
    prompt: `ช่วยอธิบายเรื่อง "${topic}" ในบท ${lesson.title} อีกครั้ง ยังไม่ค่อยเข้าใจ`,
    subjectId: lesson.subjectId,
  });

  return (
    <>
      <div className={styles.top}>
        <nav className={styles.crumbs} aria-label="เส้นทาง">
          <Link to="/lessons">บทเรียน</Link>
          <ChevronRight aria-hidden />
          <Link to={`/lessons?subject=${subject.id}`}>{subject.name}</Link>
        </nav>
        {isMyLesson(lesson.id) && (
          <Button
            variant="ghost"
            size="sm"
            icon={<Trash2 />}
            onClick={() => {
              navigate('/lessons', { replace: true });
              removeMyLesson(lesson.id);
            }}
          >
            ลบบทเรียนนี้
          </Button>
        )}
      </div>

      <div className={styles.layout}>
        <article>
          <header>
            <div className={styles.eyebrow}>
              <SubjectMark subjectId={lesson.subjectId} />
              <span aria-hidden>·</span>
              <span>{lesson.unit}</span>
              <span aria-hidden>·</span>
              <span>{lesson.minutes} นาที</span>
            </div>
            <h1 className={styles.title}>{lesson.title}</h1>
            <p className={styles.summary}>{lesson.summary}</p>
            <div className={styles.progress}>
              <Progress value={lesson.ratio} label="ความคืบหน้าบทเรียน" />
              <span className="tabular">
                {lesson.progress.completedSections} จาก {total} ส่วน
              </span>
            </div>
          </header>

          {lesson.sections.slice(0, visible).map((section, i) => (
            <section
              key={section.id}
              id={section.id}
              ref={(el) => {
                sectionRefs.current[i] = el;
              }}
              className={styles.section}
              aria-labelledby={`${section.id}-title`}
            >
              <h2 id={`${section.id}-title`} className={styles.sectionTitle}>
                <span className={`${styles.number} tabular`}>{String(i + 1).padStart(2, '0')}</span>
                {section.title}
              </h2>
              <Markdown>{section.body}</Markdown>
              {i === current && (
                <div className={styles.next}>
                  <Button variant="primary" icon={i === total - 1 ? <Check /> : undefined} onClick={advance}>
                    {i === total - 1 ? 'จบบทเรียน' : 'เข้าใจแล้ว ไปต่อ'}
                    {i < total - 1 && <ArrowRight aria-hidden />}
                  </Button>
                  <ButtonLink to="/tutor" state={askAbout(section.title)} variant="ghost" icon={<MessagesSquare />}>
                    ยังไม่เข้าใจ ถามหมวย
                  </ButtonLink>
                </div>
              )}
            </section>
          ))}

          {!completed && visible < total && <p className={styles.locked}>อีก {total - visible} ส่วนจะเปิดเมื่อเข้าใจส่วนนี้แล้ว</p>}

          {completed && (
            <div className={styles.done}>
              <span className={styles.doneLabel}>
                <CircleCheck aria-hidden />
                เรียนจบบทนี้แล้ว
              </span>
              <Button variant="ghost" icon={<RotateCcw />} onClick={() => restartLesson(lesson.id)}>
                เรียนอีกครั้ง
              </Button>
              {next && (
                <ButtonLink to={`/lessons/${next.id}`} variant="secondary">
                  {next.title}
                  <ArrowRight aria-hidden />
                </ButtonLink>
              )}
            </div>
          )}
        </article>

        <aside className={styles.outline} aria-label="สารบัญบทเรียน">
          <p className={styles.outlineTitle}>ในบทนี้</p>
          <ol className={styles.outlineList}>
            {lesson.sections.map((section, i) => {
              const done = i < lesson.progress.completedSections || completed;
              const isCurrent = i === current;
              const locked = i >= visible;
              return (
                <li key={section.id}>
                  <button
                    type="button"
                    className={styles.outlineItem}
                    aria-current={isCurrent ? 'step' : undefined}
                    disabled={locked}
                    onClick={() => sectionRefs.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                  >
                    <span className={styles.outlineIcon} aria-hidden>
                      {done ? <Check className={styles.check} /> : isCurrent ? <span className={styles.currentDot} /> : <Lock />}
                    </span>
                    {section.title}
                  </button>
                </li>
              );
            })}
          </ol>
          <ButtonLink to="/tutor" state={askAbout(lesson.title)} variant="secondary" size="sm" icon={<MessagesSquare />}>
            ถามหมวยเกี่ยวกับบทนี้
          </ButtonLink>
        </aside>
      </div>

      <Dialog open={celebrating} onClose={() => setCelebrating(false)} labelledBy="achievement-title">
        <div className={styles.achievement}>
          <Mascot framing="portrait" expression="happy" label="หมวยดีใจด้วย" className={styles.achievementMascot} />
          <p className={styles.achievementEyebrow}>เรียนจบแล้ว</p>
          <h2 id="achievement-title" className={styles.achievementTitle}>
            {lesson.title}
          </h2>
          <p className={styles.achievementBody}>
            ครบทั้ง {total} ส่วน ตอนนี้{subject.name}เรียนจบ{' '}
            {siblings.filter((l) => withProgress(l.id, progressAll).status === 'completed').length} จาก {siblings.length} บทเรียน
          </p>
          <div className={styles.achievementActions}>
            {next ? (
              <ButtonLink to={`/lessons/${next.id}`} variant="primary" size="lg" onClick={() => setCelebrating(false)}>
                บทถัดไป: {next.title}
              </ButtonLink>
            ) : (
              <ButtonLink to="/lessons" variant="primary" size="lg" onClick={() => setCelebrating(false)}>
                ดูบทเรียนทั้งหมด
              </ButtonLink>
            )}
            <Button variant="ghost" onClick={() => setCelebrating(false)}>
              อยู่ที่หน้านี้ต่อ
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}

function LessonSkeleton() {
  return (
    <div aria-busy="true" aria-label="กำลังโหลดบทเรียน" style={{ maxWidth: 720 }}>
      <Skeleton width={160} height={14} style={{ marginBottom: 28 }} />
      <Skeleton width={220} height={14} />
      <Skeleton width="70%" height={40} style={{ marginTop: 14 }} />
      <Skeleton width="55%" height={16} style={{ marginTop: 14 }} />
      <Skeleton height={4} style={{ margin: '28px 0 48px' }} />
      {[0, 1, 2, 3].map((i) => (
        <Skeleton key={i} height={16} width={`${92 - i * 9}%`} style={{ marginBottom: 14 }} />
      ))}
    </div>
  );
}
