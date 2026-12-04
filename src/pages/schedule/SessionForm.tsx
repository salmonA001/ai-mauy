import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { dayKey } from '../../data/activity';
import { addSession } from '../../data/sessions';
import { useProfile } from '../../data/profile';
import { subjectsFor } from '../../data/subjects';
import type { SubjectId } from '../../data/types';
import styles from './SessionForm.module.css';

const durations = [15, 30, 45, 60, 90, 120];

function nextHour(now: Date): string {
  return `${String((now.getHours() + 1) % 24).padStart(2, '0')}:00`;
}

/** Plans one study session. Calls `onDone` after saving or cancelling. */
export function SessionForm({ subjectId, onDone }: { subjectId: SubjectId; onDone: () => void }) {
  const { grade } = useProfile();
  const now = new Date();
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<SubjectId>(subjectId);
  const [date, setDate] = useState(dayKey(now));
  const [time, setTime] = useState(nextHour(now));
  const [minutes, setMinutes] = useState(30);

  return (
    <form
      className={styles.form}
      onSubmit={(e) => {
        e.preventDefault();
        addSession({ title: title.trim(), subjectId: subject, start: new Date(`${date}T${time}`).toISOString(), minutes });
        onDone();
      }}
    >
      <h2 id="session-form-title" className={styles.title}>
        เพิ่มเวลาเรียน
      </h2>

      <label className={styles.field}>
        <span className={styles.label}>จะเรียนอะไร</span>
        <input
          className={styles.control}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          maxLength={80}
          placeholder="เช่น ทบทวนอนุพันธ์ 10 ข้อ"
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>วิชา</span>
        <select className={styles.control} value={subject} onChange={(e) => setSubject(e.target.value as SubjectId)}>
          {subjectsFor(grade).map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </label>

      <div className={styles.row}>
        <label className={styles.field}>
          <span className={styles.label}>วันที่</span>
          <input className={styles.control} type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>เวลา</span>
          <input className={styles.control} type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
        </label>
      </div>

      <label className={styles.field}>
        <span className={styles.label}>นานเท่าไร</span>
        <select className={styles.control} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
          {durations.map((d) => (
            <option key={d} value={d}>
              {d} นาที
            </option>
          ))}
        </select>
      </label>

      <div className={styles.actions}>
        <Button variant="ghost" onClick={onDone}>
          ยกเลิก
        </Button>
        <Button type="submit" variant="primary">
          บันทึก
        </Button>
      </div>
    </form>
  );
}
