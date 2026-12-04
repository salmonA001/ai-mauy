import { Trash2 } from 'lucide-react';
import { getSubject } from '../../data/subjects';
import type { StudySession } from '../../data/types';
import { cx } from '../../lib/cx';
import { formatDayLabel, formatShortDay, formatTime, isSameDay, startOfDay } from '../../lib/format';
import { IconButton } from '../ui/Button';
import styles from './ScheduleList.module.css';

function startsIn(start: Date, now: Date): string | null {
  const minutes = Math.round((start.getTime() - now.getTime()) / 60_000);
  if (minutes < 0 || minutes > 180) return null;
  if (minutes < 60) return `อีก ${minutes} นาที`;
  return `อีก ${Math.floor(minutes / 60)} ชม. ${minutes % 60} นาที`;
}

function groupByDay(items: StudySession[]): { day: Date; items: StudySession[] }[] {
  const groups: { day: Date; items: StudySession[] }[] = [];
  for (const item of items) {
    const start = new Date(item.start);
    const last = groups.at(-1);
    if (last && isSameDay(last.day, start)) last.items.push(item);
    else groups.push({ day: startOfDay(start), items: [item] });
  }
  return groups;
}

interface ScheduleListProps {
  /** Sorted by start. */
  items: StudySession[];
  now?: Date;
  onRemove?: (session: StudySession) => void;
}

/** Day-grouped timeline of study sessions. Sessions already past are muted. */
export function ScheduleList({ items, now = new Date(), onRemove }: ScheduleListProps) {
  return (
    <div>
      {groupByDay(items).map(({ day, items: dayItems }) => {
        const label = formatDayLabel(day, now);
        const relative = label === 'วันนี้' || label === 'พรุ่งนี้' || label === 'เมื่อวาน';
        return (
          <div key={day.toISOString()} className={styles.day}>
            <h3 className={styles.dayLabel}>
              {label}
              {relative && <span className={styles.dayDate}>{formatShortDay(day)}</span>}
            </h3>
            <ol className={styles.items}>
              {dayItems.map((item) => {
                const start = new Date(item.start);
                const past = start.getTime() + item.minutes * 60_000 < now.getTime();
                const soon = startsIn(start, now);
                return (
                  <li key={item.id} className={cx(styles.item, styles[item.subjectId], past && styles.past)}>
                    <time className={cx(styles.time, 'tabular')} dateTime={item.start}>
                      {formatTime(start)}
                    </time>
                    <span className={styles.dot} aria-hidden />
                    <div className={styles.body}>
                      <span className={styles.title}>{item.title}</span>
                      <span className={styles.meta}>
                        {getSubject(item.subjectId).name} · {item.minutes} นาที
                      </span>
                      {soon && <span className={styles.soon}>{soon}</span>}
                    </div>
                    {onRemove && (
                      <IconButton label={`ลบ ${item.title}`} size="sm" tooltip={false} onClick={() => onRemove(item)}>
                        <Trash2 />
                      </IconButton>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        );
      })}
    </div>
  );
}
