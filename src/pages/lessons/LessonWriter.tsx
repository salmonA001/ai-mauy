import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { InvalidLessonError, writeLesson } from '../../data/myLessons';
import { useProfile } from '../../data/profile';
import { subjectsFor } from '../../data/subjects';
import type { SubjectId } from '../../data/types';
import { claudeStatusStore, describeClaudeError, isCancelled } from '../../lib/claude';
import { useStore } from '../../lib/store';
import styles from './LessonWriter.module.css';

const examples: Record<SubjectId, string> = {
  math: 'เศษส่วน',
  science: 'ระบบสุริยะ',
  physics: 'การเคลื่อนที่แบบโพรเจกไทล์',
  chemistry: 'พันธะเคมี',
  english: 'Present Simple Tense',
  computing: 'การเขียนโปรแกรมแบบมีเงื่อนไข',
};

/** Asks Claude for a lesson on a topic the student names, then opens it. Unmounting stops the request. */
export function LessonWriter({ onClose }: { onClose: () => void }) {
  const profile = useProfile();
  const claude = useStore(claudeStatusStore);
  const navigate = useNavigate();
  const [subjectId, setSubjectId] = useState<SubjectId>(profile.focusSubjects[0]);
  const [topic, setTopic] = useState('');
  const [writing, setWriting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => () => abort.current?.abort(), []);

  async function write() {
    abort.current = new AbortController();
    setWriting(true);
    setError(null);
    try {
      const lesson = await writeLesson(subjectId, topic.trim(), profile, abort.current.signal);
      navigate(`/lessons/${lesson.id}`);
    } catch (e) {
      if (isCancelled(e)) return;
      setError(e instanceof InvalidLessonError ? 'บทเรียนที่ได้มาไม่ครบถ้วน ลองให้หมวยเขียนใหม่อีกครั้ง' : describeClaudeError(e));
    } finally {
      abort.current = null;
      setWriting(false);
    }
  }

  return (
    <form
      className={styles.form}
      onSubmit={(e) => {
        e.preventDefault();
        void write();
      }}
    >
      <h2 id="lesson-writer-title" className={styles.title}>
        ให้หมวยเขียนบทเรียน
      </h2>
      <p className={styles.lead}>บอกเรื่องที่กำลังเรียนอยู่ หมวยจะใช้ Claude เขียนบทเรียนตามหลักสูตรชั้น {profile.grade} ให้</p>
      {claude.state === 'unavailable' && (
        <p className={styles.unavailable} role="status">
          {claude.reason}
        </p>
      )}

      <label className={styles.field}>
        <span className={styles.label}>วิชา</span>
        <select className={styles.control} value={subjectId} onChange={(e) => setSubjectId(e.target.value as SubjectId)} disabled={writing}>
          {subjectsFor(profile.grade).map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.field}>
        <span className={styles.label}>เรื่องที่อยากเรียน</span>
        <input
          className={styles.control}
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          required
          maxLength={80}
          placeholder={`เช่น ${examples[subjectId]}`}
          disabled={writing}
        />
      </label>

      {writing && (
        <p className={styles.status} role="status">
          หมวยกำลังเขียนบทเรียน อาจใช้เวลาประมาณหนึ่งนาที…
        </p>
      )}
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      <div className={styles.actions}>
        {writing ? (
          <Button variant="ghost" onClick={() => abort.current?.abort()}>
            หยุด
          </Button>
        ) : (
          <Button variant="ghost" onClick={onClose}>
            ยกเลิก
          </Button>
        )}
        <Button type="submit" variant="primary" disabled={writing || claude.state === 'unavailable'}>
          เขียนบทเรียน
        </Button>
      </div>
    </form>
  );
}
