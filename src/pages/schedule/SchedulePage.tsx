import { ChevronLeft, ChevronRight, GraduationCap, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Page, PageHeader } from '../../components/layout/Page';
import { ScheduleList } from '../../components/schedule/ScheduleList';
import { Button, IconButton } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { Progress } from '../../components/ui/Progress';
import { SubjectMark } from '../../components/ui/SubjectMark';
import { preparesForTcas } from '../../data/grades';
import { useProfile } from '../../data/profile';
import { removeSession, sessionsStore } from '../../data/sessions';
import { subjects } from '../../data/subjects';
import { tcasDates } from '../../data/tcas';
import { addDays, formatDay, formatMinutes, startOfWeek } from '../../lib/format';
import { useStore } from '../../lib/store';
import styles from './Schedule.module.css';
import { SessionForm } from './SessionForm';

const rangeFormatter = new Intl.DateTimeFormat('th-TH', { day: 'numeric', month: 'long' });

export function SchedulePage() {
  const sessions = useStore(sessionsStore);
  const profile = useProfile();
  const [weekOffset, setWeekOffset] = useState(0);
  const [adding, setAdding] = useState(false);
  const weekStart = addDays(startOfWeek(new Date()), weekOffset * 7);
  const weekEnd = addDays(weekStart, 7);

  const actions = (
    <div className={styles.weekNav}>
      <IconButton label="สัปดาห์ก่อน" onClick={() => setWeekOffset((w) => w - 1)}>
        <ChevronLeft />
      </IconButton>
      <Button variant="secondary" size="sm" onClick={() => setWeekOffset(0)} disabled={weekOffset === 0}>
        สัปดาห์นี้
      </Button>
      <IconButton label="สัปดาห์ถัดไป" onClick={() => setWeekOffset((w) => w + 1)}>
        <ChevronRight />
      </IconButton>
      <Button variant="primary" size="sm" icon={<Plus />} onClick={() => setAdding(true)}>
        เพิ่มเวลาเรียน
      </Button>
    </div>
  );

  const week = sessions.filter((s) => new Date(s.start) >= weekStart && new Date(s.start) < weekEnd);
  const exams = preparesForTcas(profile.grade) ? tcasDates.filter((d) => d.start < weekEnd && (d.end ?? d.start) >= weekStart) : [];
  const totalMinutes = week.reduce((sum, s) => sum + s.minutes, 0);
  const bySubject = subjects
    .map((s) => ({ subject: s, minutes: week.filter((i) => i.subjectId === s.id).reduce((sum, i) => sum + i.minutes, 0) }))
    .filter((s) => s.minutes > 0)
    .sort((a, b) => b.minutes - a.minutes);

  return (
    <Page>
      <PageHeader title="ตารางเรียน" description={rangeFormatter.formatRange(weekStart, addDays(weekEnd, -1))} actions={actions} />
      <div className={styles.layout}>
        <div>
          {exams.length > 0 && (
            <ul className={styles.exams} aria-label="วันสำคัญ TCAS70 ในสัปดาห์นี้">
              {exams.map((d) => (
                <li key={d.id}>
                  <Link to="/exams" className={styles.exam}>
                    <GraduationCap aria-hidden />
                    <span>
                      {d.title} · {formatDay(d.start)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {week.length > 0 ? (
            <ScheduleList items={week} onRemove={(s) => removeSession(s.id)} />
          ) : (
            <p className={styles.empty}>ยังไม่มีแผนการเรียนในสัปดาห์นี้ กด “เพิ่มเวลาเรียน” เพื่อวางแผน</p>
          )}
        </div>
        {week.length > 0 && (
          <aside className={styles.summary} aria-label="สรุปสัปดาห์">
            <h2 className={styles.summaryTitle}>เวลาเรียนที่วางแผนไว้</h2>
            <p className={styles.total}>
              {week.length} รายการ · รวม {formatMinutes(totalMinutes)} จากเป้า {formatMinutes(profile.weeklyGoalHours * 60)}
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

      <Dialog open={adding} onClose={() => setAdding(false)} labelledBy="session-form-title">
        <SessionForm subjectId={profile.focusSubjects[0]} onDone={() => setAdding(false)} />
      </Dialog>
    </Page>
  );
}
