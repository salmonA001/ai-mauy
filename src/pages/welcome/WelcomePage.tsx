import { ArrowRight, Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Logo } from '../../components/Logo';
import { Button } from '../../components/ui/Button';
import { SubjectMark } from '../../components/ui/SubjectMark';
import { profileStore } from '../../data/profile';
import { grades, type Grade } from '../../data/grades';
import { subjectsFor } from '../../data/subjects';
import type { SubjectId } from '../../data/types';
import { Mascot, type Expression } from '../../mascot/Mascot';
import styles from './Welcome.module.css';

const goals = [3, 6, 9, 12];

export function WelcomePage() {
  const navigate = useNavigate();
  const initial = profileStore.get();
  const [nickname, setNickname] = useState(initial?.nickname ?? '');
  const [grade, setGrade] = useState<Grade | null>(initial?.grade ?? null);
  const [focus, setFocus] = useState<SubjectId[]>(initial?.focusSubjects ?? []);
  const [goal, setGoal] = useState(initial?.weeklyGoalHours ?? 6);
  const name = nickname.trim();
  const complete = name !== '' && grade !== null && focus.length > 0;
  const [expression, setExpression] = useState<Expression>('wave');

  useEffect(() => {
    if (expression === 'idle') return;
    const timer = setTimeout(() => setExpression('idle'), expression === 'wave' ? 2800 : 900);
    return () => clearTimeout(timer);
  }, [expression]);

  const offered = grade ? subjectsFor(grade) : [];

  const chooseGrade = (g: Grade) => {
    setGrade(g);
    // A subject this grade does not teach cannot stay in focus
    setFocus((f) => f.filter((id) => subjectsFor(g).some((s) => s.id === id)));
  };

  const toggle = (id: SubjectId) => {
    const adding = !focus.includes(id);
    setFocus((f) => (adding ? [...f, id] : f.filter((s) => s !== id)));
    if (adding) setExpression('happy');
  };

  const speech =
    name === ''
      ? 'บอกชื่อเล่นหมวยหน่อยนะ จะได้เรียกถูก'
      : grade === null
        ? `ยินดีที่ได้รู้จัก ${name} เรียนอยู่ชั้นไหนบอกหมวยหน่อยนะ`
        : focus.length === 0
          ? `ชั้น ${grade} เลือกวิชาที่อยากให้หมวยช่วยอย่างน้อยหนึ่งวิชานะ`
          : `ได้เลย เทอมนี้เราจะโฟกัส${
              focus.length > 2
                ? ` ${focus.length} วิชา`
                : offered
                    .filter((s) => focus.includes(s.id))
                    .map((s) => s.name)
                    .join('กับ')
            }ด้วยกัน`;

  return (
    <div className={styles.welcome}>
      <div className={styles.content}>
        <span className={styles.logo}>
          <Logo />
        </span>
        <form
          className={styles.form}
          onSubmit={(e) => {
            e.preventDefault();
            if (!complete) throw new Error('Welcome form submitted incomplete');
            profileStore.set({ nickname: name, grade, focusSubjects: focus, weeklyGoalHours: goal });
            navigate('/', { replace: true });
          }}
        >
          <h1 className={styles.title}>สวัสดี ฉันชื่อหมวย</h1>
          <p className={styles.lead}>
            ติวเตอร์ที่ช่วยให้เข้าใจบทเรียนจริง ๆ ไม่ใช่แค่จำคำตอบ ก่อนเริ่ม <span className={styles.nowrap}>บอกหมวยหน่อย</span>ว่าเราคือใคร และอยากโฟกัสอะไร
          </p>

          <div className={styles.field}>
            <label className={styles.legend} htmlFor="nickname">
              ชื่อเล่น
            </label>
            <input
              id="nickname"
              className={styles.input}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={30}
              autoComplete="nickname"
              placeholder="หมวยจะเรียกเราว่า…"
            />
          </div>

          <fieldset className={styles.field}>
            <legend className={styles.legend}>ระดับชั้น</legend>
            <div className={`${styles.segmented} ${styles.grades}`} role="radiogroup" aria-label="ระดับชั้น">
              {grades.map((g) => (
                <button
                  key={g}
                  type="button"
                  role="radio"
                  aria-checked={grade === g}
                  className={styles.segment}
                  onClick={() => chooseGrade(g)}
                >
                  {g}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className={styles.field}>
            <legend className={styles.legend}>วิชาที่อยากโฟกัส</legend>
            {grade === null && <p className={styles.hint}>เลือกระดับชั้นก่อน หมวยจะแสดงวิชาที่เรียนในชั้นนั้น</p>}
            <div className={styles.chips}>
              {offered.map((s) => {
                const on = focus.includes(s.id);
                return (
                  <button key={s.id} type="button" className={styles.chip} aria-pressed={on} onClick={() => toggle(s.id)}>
                    {on && <Check aria-hidden />}
                    <SubjectMark subjectId={s.id} />
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className={styles.field}>
            <legend className={styles.legend}>เป้าหมายต่อสัปดาห์</legend>
            <div className={styles.segmented} role="radiogroup" aria-label="ชั่วโมงต่อสัปดาห์">
              {goals.map((g) => (
                <button key={g} type="button" role="radio" aria-checked={goal === g} className={styles.segment} onClick={() => setGoal(g)}>
                  {g} ชม.
                </button>
              ))}
            </div>
            <p className={styles.hint}>ประมาณวันละ {Math.round((goal * 60) / 7)} นาที ปรับได้ภายหลังจากเมนูบัญชี</p>
          </fieldset>

          <Button type="submit" variant="primary" size="lg" className={styles.submit} disabled={!complete}>
            เริ่มเรียนกับหมวย
            <ArrowRight aria-hidden />
          </Button>
        </form>
      </div>

      <div className={styles.stage}>
        <Mascot framing="bust" expression={expression} label="หมวย ติวเตอร์ AI โบกมือทักทาย" className={styles.mascot} />
        <p key={speech} className={styles.speech} aria-live="polite">
          {speech}
        </p>
      </div>
    </div>
  );
}
