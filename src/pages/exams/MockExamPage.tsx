import { Check, MessagesSquare, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Page, PageHeader } from '../../components/layout/Page';
import { Markdown } from '../../components/markdown/Markdown';
import { Button, ButtonLink } from '../../components/ui/Button';
import { Progress } from '../../components/ui/Progress';
import { useStudyTimer } from '../../data/useStudyTimer';
import { chooseAnswer, deadlineOf, mockExamsStore, scoreOf, submitExam, type ExamQuestion, type MockExam } from '../../exams/mockExams';
import { getPreset } from '../../exams/presets';
import { cx } from '../../lib/cx';
import { useStore } from '../../lib/store';
import styles from './MockExam.module.css';

const letters = ['1', '2', '3', '4', '5'];

export function MockExamPage() {
  const { examId } = useParams() as { examId: string };
  const exam = useStore(mockExamsStore).find((e) => e.id === examId);
  useStudyTimer();

  if (!exam) {
    return (
      <Page>
        <PageHeader title="ไม่พบชุดข้อสอบนี้" description="อาจถูกลบไปแล้ว หรือทำบนอุปกรณ์อื่น" />
        <ButtonLink to="/exams" variant="primary">
          กลับไปเตรียมสอบ
        </ButtonLink>
      </Page>
    );
  }
  return <Page>{exam.submittedAt ? <Results exam={exam} /> : <Taking exam={exam} />}</Page>;
}

function useRemaining(exam: MockExam): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return Math.max(0, deadlineOf(exam).getTime() - now);
}

function formatClock(ms: number): string {
  const seconds = Math.ceil(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function Taking({ exam }: { exam: MockExam }) {
  const preset = getPreset(exam.presetId);
  const remaining = useRemaining(exam);
  const answered = exam.answers.filter((a) => a !== null).length;

  useEffect(() => {
    if (remaining === 0) submitExam(exam.id);
  }, [remaining, exam.id]);

  return (
    <>
      <PageHeader title={preset.title} description={`ข้อสอบจำลอง ${exam.questions.length} ข้อ · ${preset.minutes} นาที`} />
      <div className={styles.bar} role="group" aria-label="สถานะการทำข้อสอบ">
        <span className={cx(styles.clock, 'tabular', remaining < 60_000 && styles.urgent)} role="timer" aria-label="เวลาที่เหลือ">
          {formatClock(remaining)}
        </span>
        <span className={styles.answered}>
          ตอบแล้ว {answered}/{exam.questions.length}
        </span>
        <Progress className={styles.answeredBar} value={answered / exam.questions.length} label="จำนวนข้อที่ตอบแล้ว" />
        <Button variant="primary" size="sm" onClick={() => submitExam(exam.id)}>
          ส่งคำตอบ
        </Button>
      </div>
      <ol className={styles.questions}>
        {exam.questions.map((q, i) => (
          <li key={i} className={styles.question}>
            <fieldset className={styles.fieldset}>
              <legend className={styles.number}>ข้อ {i + 1}</legend>
              <Markdown className={styles.prompt}>{q.question}</Markdown>
              <div className={styles.choices}>
                {q.choices.map((choice, c) => (
                  <label key={c} className={cx(styles.choice, exam.answers[i] === c && styles.chosen)}>
                    <input type="radio" name={`q${i}`} checked={exam.answers[i] === c} onChange={() => chooseAnswer(exam.id, i, c)} />
                    <span className={styles.letter} aria-hidden>
                      {letters[c]}
                    </span>
                    <Markdown className={styles.choiceText}>{choice}</Markdown>
                  </label>
                ))}
              </div>
            </fieldset>
          </li>
        ))}
      </ol>
      <div className={styles.footer}>
        <Button variant="primary" onClick={() => submitExam(exam.id)}>
          ส่งคำตอบ
        </Button>
      </div>
    </>
  );
}

function askPrompt(q: ExamQuestion, index: number, chosen: number | null): string {
  const choices = q.choices.map((c, i) => `${letters[i]}) ${c}`).join('\n');
  const mine = chosen === null ? 'ไม่ได้ตอบ' : `ตอบข้อ ${letters[chosen]}`;
  return `ช่วยอธิบายข้อสอบจำลองข้อ ${index + 1} ให้หน่อย\n\n${q.question}\n\n${choices}\n\nเรา${mine} เฉลยคือข้อ ${letters[q.answer]}`;
}

function Results({ exam }: { exam: MockExam }) {
  const preset = getPreset(exam.presetId);
  const score = scoreOf(exam);
  const used = Math.min(new Date(exam.submittedAt!).getTime() - new Date(exam.startedAt).getTime(), preset.minutes * 60_000);

  return (
    <>
      <PageHeader title={preset.title} description="ผลข้อสอบจำลอง" />
      <section className={styles.summary} aria-label="คะแนน">
        <p className={styles.score}>
          <span className="tabular">{score}</span>
          <span className={styles.outOf}>/{exam.questions.length}</span>
        </p>
        <div>
          <p className={styles.summaryText}>
            ถูก {score} ข้อ · ใช้เวลา {formatClock(used)} จาก {preset.minutes} นาที
          </p>
          <div className={styles.summaryActions}>
            <ButtonLink to="/exams" variant="primary">
              ทำชุดใหม่
            </ButtonLink>
          </div>
        </div>
      </section>
      <ol className={styles.questions}>
        {exam.questions.map((q, i) => {
          const chosen = exam.answers[i];
          const correct = chosen === q.answer;
          return (
            <li key={i} className={styles.question}>
              <p className={cx(styles.verdict, correct ? styles.right : styles.wrong)}>
                {correct ? <Check aria-hidden /> : <X aria-hidden />}
                ข้อ {i + 1} · {correct ? 'ถูก' : chosen === null ? 'ไม่ได้ตอบ' : 'ผิด'}
              </p>
              <Markdown className={styles.prompt}>{q.question}</Markdown>
              <ul className={styles.choices}>
                {q.choices.map((choice, c) => (
                  <li key={c} className={cx(styles.choice, c === q.answer && styles.key, c === chosen && !correct && styles.miss)}>
                    <span className={styles.letter} aria-hidden>
                      {letters[c]}
                    </span>
                    <Markdown className={styles.choiceText}>{choice}</Markdown>
                    {c === q.answer && <span className={styles.tag}>เฉลย</span>}
                    {c === chosen && !correct && <span className={styles.tag}>คำตอบของเรา</span>}
                  </li>
                ))}
              </ul>
              <div className={styles.explanation}>
                <p className={styles.explanationLabel}>คำอธิบาย</p>
                <Markdown>{q.explanation}</Markdown>
              </div>
              <ButtonLink
                to="/tutor"
                state={{ prompt: askPrompt(q, i, chosen), subjectId: preset.subjectId }}
                variant="ghost"
                size="sm"
                icon={<MessagesSquare />}
              >
                ถามหมวยข้อนี้
              </ButtonLink>
            </li>
          );
        })}
      </ol>
      <p className={styles.back}>
        <Link to="/exams">กลับไปเตรียมสอบ</Link>
      </p>
    </>
  );
}
