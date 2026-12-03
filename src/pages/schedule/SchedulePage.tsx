import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { Page, PageHeader } from '../../components/layout/Page';
import { ScheduleList } from '../../components/schedule/ScheduleList';
import { Button, IconButton } from '../../components/ui/Button';
import { Progress } from '../../components/ui/Progress';
import { Skeleton } from '../../components/ui/Skeleton';
import { SubjectMark } from '../../components/ui/SubjectMark';
import { fetchSchedule } from '../../data/api';
import { subjects } from '../../data/subjects';
import { addDays, formatMinutes, startOfWeek } from '../../lib/format';
import { useAsync } from '../../lib/useAsync';
import styles from './Schedule.module.css';

const rangeFormatter = new Intl.DateTimeFormat('th-TH', { day: 'numeric', month: 'long' });

export function SchedulePage() {
  const items = useAsync(fetchSchedule, []);
  const [weekOffset, setWeekOffset] = useState(0);
  const weekStart = addDays(startOfWeek(new Date()), weekOffset * 7);
  const weekEnd = addDays(weekStart, 7);

  const nav = (
    <div className={styles.weekNav}>
      <IconButton label="สัปดาห์ก่อน" onClick={() => setWeekOffset((w) => w - 1)}>
        <ChevronLeft />
      </IconButton>
      <Button variant="secondary" size="sm" onClick={() => setWeekOffset(0)} disabled={weekOffset === 0}>
        สัปดาห์นี้
      </Button>
      <IconButton label="สัปดาห์ถัดไป" tooltip="bottom-end" onClick={() => setWeekOffset((w) => w + 1)}>
        <ChevronRight />
      </IconButton>
    </div>
  );

  const header = <PageHeader title="ตารางเรียน" description={rangeFormatter.formatRange(weekStart, addDays(weekEnd, -1))} actions={nav} />;

  if (!items) {
    return (
      <Page>
        {header}
        <div aria-busy="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <Skeleton key={i} height={44} style={{ marginBottom: 18, maxWidth: 640 }} />
          ))}
        </div>
      </Page>
    );
  }

  const week = items.filter((i) => i.start >= weekStart && i.start < weekEnd);
  const totalMinutes = week.reduce((sum, i) => sum + i.minutes, 0);
  const bySubject = subjects
    .map((s) => ({ subject: s, minutes: week.filter((i) => i.subjectId === s.id).reduce((sum, i) => sum + i.minutes, 0) }))
    .filter((s) => s.minutes > 0)
    .sort((a, b) => b.minutes - a.minutes);

  return (
    <Page>
      {header}
      <div className={styles.layout}>
        <div>{week.length > 0 ? <ScheduleList items={week} /> : <p className={styles.empty}>ยังไม่มีแผนการเรียนในสัปดาห์นี้</p>}</div>
        {week.length > 0 && (
          <aside className={styles.summary} aria-label="สรุปสัปดาห์">
            <h2 className={styles.summaryTitle}>เวลาเรียนที่วางแผนไว้</h2>
            <p className={styles.total}>
              {week.length} รายการ · รวม {formatMinutes(totalMinutes)}
            </p>
            <ul className={styles.bySubject}>
              {bySubject.map(({ subject, minutes }) => (
                <li key={subject.id}>
                  <SubjectMark subjectId={subject.id} />
                  <span className="tabular">{formatMinutes(minutes)}</span>
                  <Progress value={minutes / totalMinutes} label={`สัดส่วนเวลา ${subject.name}`} tone="neutral" />
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </Page>
  );
}
