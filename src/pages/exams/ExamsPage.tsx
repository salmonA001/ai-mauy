import { ArrowUpRight, Clock, ListChecks, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Page, PageHeader, Section } from '../../components/layout/Page';
import { Button } from '../../components/ui/Button';
import { SubjectMark } from '../../components/ui/SubjectMark';
import { preparesForTcas } from '../../data/grades';
import { useProfile } from '../../data/profile';
import { daysUntil, nextTcasDate, officialLinks, tcasDates, type TcasDate } from '../../data/tcas';
import { generateExam, InvalidExamError, mockExamsStore, scoreOf } from '../../exams/mockExams';
import { examPresetsFor, getPreset, type ExamPresetId } from '../../exams/presets';
import { claudeStatusStore, describeClaudeError, isCancelled } from '../../lib/claude';
import { cx } from '../../lib/cx';
import { formatDay, formatRelative, formatShortDay, formatTime } from '../../lib/format';
import { useStore } from '../../lib/store';
import styles from './Exams.module.css';

export function ExamsPage() {
  const { grade } = useProfile();
  const now = new Date();
  const practice = (
    <Section title="ข้อสอบจำลอง">
      <MockExamPicker />
    </Section>
  );
  const results = (
    <Section title="ผลการทำข้อสอบ">
      <PastExams />
    </Section>
  );

  if (!preparesForTcas(grade)) {
    return (
      <Page>
        <PageHeader title="เตรียมสอบ" description={`แบบทดสอบตามหลักสูตรชั้น ${grade}`} />
        <div className={styles.columns}>
          <div>{practice}</div>
          <div>{results}</div>
        </div>
      </Page>
    );
  }

  const next = nextTcasDate(now);
  return (
    <Page>
      <PageHeader title="เตรียมสอบ" description="TCAS70 · ปีการศึกษา 2570" />
      {next && <Countdown date={next} now={now} />}
      <div className={styles.columns}>
        <div>
          {practice}
          {results}
        </div>
        <div>
          <Section title="ปฏิทิน TCAS70">
            <Calendar now={now} />
          </Section>
          <Section title="ข้อสอบจริงและแหล่งทางการ">
            <ul className={styles.links}>
              {officialLinks.map((link) => (
                <li key={link.url}>
                  <a href={link.url} target="_blank" rel="noreferrer" className={styles.link}>
                    <span className={styles.linkText}>
                      <span className={styles.linkTitle}>{link.title}</span>
                      <span className={styles.linkDescription}>{link.description}</span>
                    </span>
                    <ArrowUpRight aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </Section>
        </div>
      </div>
    </Page>
  );
}

function Countdown({ date, now }: { date: TcasDate; now: Date }) {
  const days = daysUntil(date.start, now);
  return (
    <section className={styles.countdown} aria-label="วันสำคัญถัดไป">
      <p className={styles.countdownDays}>
        {days > 0 ? (
          <>
            <span className="tabular">{days}</span> วัน
          </>
        ) : (
          'วันนี้'
        )}
      </p>
      <div>
        <p className={styles.countdownTitle}>{days > 0 ? `ถึง${date.title}` : date.title}</p>
        <p className={styles.countdownDate}>
          {formatDay(date.start)}
          {date.timed && ` · ${formatTime(date.start)}`}
          {date.end && !date.timed && ` – ${formatDay(date.end)}`}
        </p>
      </div>
    </section>
  );
}

function Calendar({ now }: { now: Date }) {
  return (
    <>
      <ol className={styles.calendar}>
        {tcasDates.map((d) => {
          const past = (d.end ?? d.start) < now;
          return (
            <li key={d.id} className={cx(styles.date, past && styles.past)}>
              <span className={styles.dateWhen}>
                {formatShortDay(d.start)}
                {d.end && !d.timed && ` – ${formatShortDay(d.end)}`}
                {d.timed && ` · ${formatTime(d.start)}–${formatTime(d.end ?? d.start)}`}
              </span>
              <a href={d.source} target="_blank" rel="noreferrer" className={styles.dateTitle}>
                {d.title}
              </a>
            </li>
          );
        })}
      </ol>
      <p className={styles.note}>
        วันที่ทั้งหมดมาจาก mytcas.com ของ ทปอ. วันสอบ A-Level ยังไม่ได้ยืนยันจากแหล่งทางการ จึงยังไม่แสดง ตรวจประกาศล่าสุดที่{' '}
        <a href="https://www.mytcas.com/" target="_blank" rel="noreferrer">
          mytcas.com
        </a>
      </p>
    </>
  );
}

function MockExamPicker() {
  const profile = useProfile();
  const claude = useStore(claudeStatusStore);
  const navigate = useNavigate();
  const [generating, setGenerating] = useState<ExamPresetId | null>(null);
  const [error, setError] = useState<{ presetId: ExamPresetId; message: string } | null>(null);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => () => abort.current?.abort(), []);

  async function start(presetId: ExamPresetId) {
    abort.current = new AbortController();
    setGenerating(presetId);
    setError(null);
    try {
      const exam = await generateExam(presetId, profile, abort.current.signal);
      navigate(`/exams/${exam.id}`);
    } catch (e) {
      if (isCancelled(e)) return;
      const message = e instanceof InvalidExamError ? 'ข้อสอบที่ได้มาไม่ครบถ้วน ลองสร้างใหม่อีกครั้ง' : describeClaudeError(e);
      setError({ presetId, message });
    } finally {
      abort.current = null;
      setGenerating(null);
    }
  }

  return (
    <>
      <p className={styles.lead}>
        {preparesForTcas(profile.grade)
          ? 'หมวยออกข้อสอบชุดใหม่ทุกครั้งด้วย Claude ตามแนวข้อสอบ A-Level จับเวลาและตรวจให้ทันที พร้อมเฉลยละเอียด ข้อสอบจริงของปีที่ผ่านมาอยู่ในลิงก์ทางการด้านข้าง'
          : `หมวยออกแบบทดสอบชุดใหม่ทุกครั้งด้วย Claude ตามเนื้อหาชั้น ${profile.grade} จับเวลาและตรวจให้ทันที พร้อมเฉลยละเอียด`}
      </p>
      {claude.state === 'unavailable' && (
        <p className={styles.unavailable} role="status">
          {claude.reason}
        </p>
      )}
      <ul className={styles.presets}>
        {examPresetsFor(profile.grade).map((p) => {
          const busy = generating === p.id;
          return (
            <li key={p.id} className={styles.preset}>
              <div className={styles.presetText}>
                <SubjectMark subjectId={p.subjectId} showName={false} />
                <span className={styles.presetTitle}>{p.title}</span>
                <span className={styles.presetMeta}>
                  <ListChecks aria-hidden /> {p.questionCount} ข้อ
                  <Clock aria-hidden /> {p.minutes} นาที
                </span>
              </div>
              {busy ? (
                <Button size="sm" variant="ghost" onClick={() => abort.current?.abort()}>
                  ยกเลิก
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="secondary"
                  icon={<Play />}
                  disabled={generating !== null || claude.state === 'unavailable'}
                  onClick={() => void start(p.id)}
                  aria-label={`เริ่มทำ ${p.title}`}
                >
                  เริ่มทำ
                </Button>
              )}
              {busy && (
                <p className={styles.status} role="status">
                  หมวยกำลังออกข้อสอบ อาจใช้เวลาประมาณหนึ่งนาที…
                </p>
              )}
              {error?.presetId === p.id && (
                <p className={styles.error} role="alert">
                  {error.message}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

function PastExams() {
  const exams = useStore(mockExamsStore);
  if (exams.length === 0) return <p className={styles.empty}>ผลการทำข้อสอบจำลองจะแสดงที่นี่</p>;
  return (
    <ul className={styles.results}>
      {exams.map((exam) => {
        const preset = getPreset(exam.presetId);
        return (
          <li key={exam.id}>
            <Link to={`/exams/${exam.id}`} className={styles.result}>
              <SubjectMark subjectId={preset.subjectId} showName={false} />
              <span className={styles.resultTitle}>{preset.title}</span>
              <span className={styles.resultMeta}>{formatRelative(exam.startedAt)}</span>
              <span className={cx(styles.resultScore, 'tabular')}>
                {exam.submittedAt ? `${scoreOf(exam)}/${exam.questions.length}` : 'ทำต่อ'}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
