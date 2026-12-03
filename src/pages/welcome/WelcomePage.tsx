import { ArrowRight, Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Logo } from '../../components/Logo';
import { Button } from '../../components/ui/Button';
import { SubjectMark } from '../../components/ui/SubjectMark';
import { preferencesStore } from '../../data/preferences';
import { student } from '../../data/student';
import { subjects } from '../../data/subjects';
import type { SubjectId } from '../../data/types';
import { Mascot, type Expression } from '../../mascot/Mascot';
import styles from './Welcome.module.css';

const goals = [3, 6, 9, 12];

export function WelcomePage() {
  const navigate = useNavigate();
  const initial = preferencesStore.get();
  const [focus, setFocus] = useState<SubjectId[]>(initial.focusSubjects);
  const [goal, setGoal] = useState(initial.weeklyGoalHours);
  const [expression, setExpression] = useState<Expression>('wave');

  useEffect(() => {
    if (expression === 'idle') return;
    const timer = setTimeout(() => setExpression('idle'), expression === 'wave' ? 2800 : 900);
    return () => clearTimeout(timer);
  }, [expression]);

  const toggle = (id: SubjectId) => {
    const adding = !focus.includes(id);
    setFocus((f) => (adding ? [...f, id] : f.filter((s) => s !== id)));
    if (adding) setExpression('happy');
  };

  const speech =
    focus.length === 0
      ? 'เลือกวิชาที่อยากให้หมวยช่วยเป็นพิเศษอย่างน้อยหนึ่งวิชานะ'
      : `ได้เลย เทอมนี้เราจะโฟกัส${
          focus.length > 2
            ? ` ${focus.length} วิชา`
            : subjects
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
            preferencesStore.set({ onboarded: true, focusSubjects: focus, weeklyGoalHours: goal });
            navigate('/', { replace: true });
          }}
        >
          <h1 className={styles.title}>สวัสดี {student.nickname} ฉันชื่อหมวย</h1>
          <p className={styles.lead}>
            ติวเตอร์ที่ช่วยให้เข้าใจบทเรียนจริง ๆ ไม่ใช่แค่จำคำตอบ ก่อนเริ่ม <span className={styles.nowrap}>บอกหมวยหน่อย</span>ว่าเทอมนี้อยากโฟกัสอะไร
          </p>

          <fieldset className={styles.field}>
            <legend className={styles.legend}>วิชาที่อยากโฟกัส</legend>
            <div className={styles.chips}>
              {subjects.map((s) => {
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

          <Button type="submit" variant="primary" size="lg" className={styles.submit} disabled={focus.length === 0}>
            เริ่มเรียนกับหมวย
            <ArrowRight aria-hidden />
          </Button>
        </form>
        <p className={styles.footer}>
          {student.firstName} {student.lastName} · {student.grade} {student.track}
        </p>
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
