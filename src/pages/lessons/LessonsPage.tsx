import { Search } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LessonList, LessonRow } from '../../components/lessons/LessonRow';
import { Page, PageHeader } from '../../components/layout/Page';
import { Skeleton } from '../../components/ui/Skeleton';
import { fetchLessons } from '../../data/api';
import type { SubjectId } from '../../data/types';
import { useAsync } from '../../lib/useAsync';
import styles from './Lessons.module.css';

export function LessonsPage() {
  const data = useAsync(fetchLessons, []);
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const selected = params.get('subject') as SubjectId | null;

  const search = (
    <label className={styles.search}>
      <Search aria-hidden />
      <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ค้นหาบทเรียน" aria-label="ค้นหาบทเรียน" />
    </label>
  );

  if (!data) {
    return (
      <Page>
        <PageHeader title="บทเรียน" description="บทเรียนในหน่วยที่กำลังเรียนของแต่ละวิชา" actions={search} />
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

  return (
    <Page>
      <PageHeader title="บทเรียน" description="บทเรียนในหน่วยที่กำลังเรียนของแต่ละวิชา" actions={search} />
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
              {subject.course} · เรียนจบ {subject.lessonsDone} จาก {subject.lessonsTotal} บทเรียน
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
    </Page>
  );
}
