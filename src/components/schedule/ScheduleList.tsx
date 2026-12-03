import { Link } from 'react-router-dom';
import { kindLabels } from '../../data/schedule';
import { getSubject } from '../../data/subjects';
import type { ScheduleItem } from '../../data/types';
import { cx } from '../../lib/cx';
import { formatDayLabel, formatShortDay, formatTime, isSameDay, startOfDay } from '../../lib/format';
import styles from './ScheduleList.module.css';

function startsIn(start: Date, now: Date): string | null {
  const minutes = Math.round((start.getTime() - now.getTime()) / 60_000);
  if (minutes < 0 || minutes > 180) return null;
  if (minutes < 60) return `อีก ${minutes} นาที`;
  return `อีก ${Math.floor(minutes / 60)} ชม. ${minutes % 60} นาที`;
}

function groupByDay(items: ScheduleItem[]): { day: Date; items: ScheduleItem[] }[] {
  const groups: { day: Date; items: ScheduleItem[] }[] = [];
  for (const item of items) {
    const last = groups.at(-1);
    if (last && isSameDay(last.day, item.start)) last.items.push(item);
    else groups.push({ day: startOfDay(item.start), items: [item] });
  }
  return groups;
}

/** Day-grouped timeline of study sessions. Sessions already past are muted. */
export function ScheduleList({ items, now = new Date() }: { items: ScheduleItem[]; now?: Date }) {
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
                const past = item.start.getTime() + item.minutes * 60_000 < now.getTime();
                const soon = startsIn(item.start, now);
                return (
                  <li key={item.id} className={cx(styles.item, styles[item.subjectId], past && styles.past)}>
                    <time className={cx(styles.time, 'tabular')} dateTime={item.start.toISOString()}>
                      {formatTime(item.start)}
                    </time>
                    <span className={styles.dot} aria-hidden />
                    <div className={styles.body}>
                      {item.lessonId ? (
                        <Link to={`/lessons/${item.lessonId}`} className={styles.title}>
                          {item.title}
                        </Link>
                      ) : (
                        <span className={styles.title}>{item.title}</span>
                      )}
                      <span className={styles.meta}>
                        {getSubject(item.subjectId).name} · {kindLabels[item.kind]} · {item.minutes} นาที
                      </span>
                      {soon && <span className={styles.soon}>{soon}</span>}
                    </div>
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
