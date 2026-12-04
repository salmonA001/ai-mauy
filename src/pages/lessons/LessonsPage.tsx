import { PenLine, Search } from 'lucide-react';
import { useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { LessonList, LessonRow } from '../../components/lessons/LessonRow';
import { Page, PageHeader } from '../../components/layout/Page';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { Skeleton } from '../../components/ui/Skeleton';
import { fetchLessons } from '../../data/api';
import { useProfile } from '../../data/profile';
import type { SubjectId } from '../../data/types';
import { useAsync } from '../../lib/useAsync';
import styles from './Lessons.module.css';
import { LessonWriter } from './LessonWriter';

export function LessonsPage() {
  const data = useAsync(fetchLessons, []);
  const { grade } = useProfile();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  // The dashboard can send the student here ready to write their first lesson
  const [writing, setWriting] = useState((location.state as { write?: boolean } | null)?.write === true);
  const selected = params.get('subject') as SubjectId | null;
  const description = `บทเรียนตามหลักสูตรชั้น ${grade}`;

  const actions = (
    <div className={styles.actions}>
      <label className={styles.search}>
        <Search aria-hidden />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ค้นหาบทเรียน" aria-label="ค้นหาบทเรียน" />
      </label>
      <Button variant="primary" icon={<PenLine />} onClick={() => setWriting(true)}>
        ให้หมวยเขียนบทเรียน
      </Button>
    </div>
  );
  const writer = (
    <Dialog open={writing} onClose={() => setWriting(false)} labelledBy="lesson-writer-title">
      <LessonWriter onClose={() => setWriting(false)} />
    </Dialog>
  );

  if (!data) {
    return (
      <Page>
        <PageHeader title="บทเรียน" description={description} actions={actions} />
        <div aria-busy="true">
          <Skeleton height={40} style={{ marginBottom: 32 }} />
          {[0, 1, 2, 3, 4].map((i) => (
            <Skeleton key={i} height={44} style={{ marginBottom: 16 }} />
          ))}
        </div>
      </Page>
    );
  }

  const q = query.trim().toLowerCase();
  const visible = data.lessons.filter(
    (l) => (!selected || l.subjectId === selected) && (!q || `${l.title} ${l.unit} ${l.summary}`.toLowerCase().includes(q)),
  );
  const groups = data.subjects
    .map((s) => ({ subject: s, lessons: visible.filter((l) => l.subjectId === s.id) }))
    .filter((g) => g.lessons.length > 0);

  const tabs: { id: SubjectId | null; label: string; count: number }[] = [
    { id: null, label: 'ทั้งหมด', count: data.lessons.length },
    ...data.subjects.map((s) => ({ id: s.id, label: s.name, count: s.lessonsTotal })),
  ];

  if (data.lessons.length === 0) {
    return (
      <Page>
        <PageHeader title="บทเรียน" description={description} actions={actions} />
        <div className={styles.first}>
          <h2 className={styles.firstTitle}>ยังไม่มีบทเรียนของชั้น {grade}</h2>
          <p className={styles.firstBody}>บอกหมวยว่ากำลังเรียนเรื่องอะไรอยู่ หมวยจะเขียนบทเรียนให้ทีละส่วน พร้อมตัวอย่างและคำถามชวนคิด</p>
          <Button variant="primary" icon={<PenLine />} onClick={() => setWriting(true)}>
            เขียนบทเรียนแรก
          </Button>
        </div>
        {writer}
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader title="บทเรียน" description={description} actions={actions} />
      <div className={styles.tabs} role="tablist" aria-label="กรองตามวิชา">
        {tabs.map((t) => (
          <button
            key={t.label}
            type="button"
            role="tab"
            aria-selected={selected === t.id}
            className={styles.tab}
            onClick={() => setParams(t.id ? { subject: t.id } : {}, { replace: true })}
          >
            {t.label}
            <span className={`${styles.count} tabular`}>{t.count}</span>
          </button>
        ))}
      </div>

      {groups.map(({ subject, lessons }) => (
        <section key={subject.id} className={styles.group} aria-labelledby={`group-${subject.id}`}>
          <div className={styles.groupHeader}>
            <h2 id={`group-${subject.id}`} className={styles.groupTitle}>
              {subject.name}
            </h2>
            <span className={styles.groupMeta}>
              เรียนจบ {subject.lessonsDone} จาก {subject.lessonsTotal} บทเรียน
            </span>
          </div>
          <LessonList>
            {lessons.map((l) => (
              <LessonRow key={l.id} lesson={l} trailing="duration" />
            ))}
          </LessonList>
        </section>
      ))}
      {groups.length === 0 && <p className={styles.empty}>ไม่พบบทเรียนที่ตรงกับ “{query}”</p>}
      {writer}
    </Page>
  );
}
