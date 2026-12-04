import { createPersistentStore } from '../lib/store';
import { addDays, startOfDay } from '../lib/format';

/** Minutes of active study per local day, keyed `YYYY-MM-DD`. */
export const activityStore = createPersistentStore<Record<string, number>>('activity', {});

export function dayKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addStudyMinute(now = new Date()): void {
  const key = dayKey(now);
  activityStore.set((all) => ({ ...all, [key]: (all[key] ?? 0) + 1 }));
}

/** Minutes studied on the days from `from` up to, not including, `to`. */
export function minutesBetween(activity: Record<string, number>, from: Date, to: Date): number {
  let total = 0;
  for (let day = startOfDay(from); day < to; day = addDays(day, 1)) total += activity[dayKey(day)] ?? 0;
  return total;
}

/** Consecutive days with study, ending today, or yesterday while today has none yet. */
export function streakDays(activity: Record<string, number>, now = new Date()): number {
  let day = activity[dayKey(now)] ? startOfDay(now) : addDays(startOfDay(now), -1);
  let streak = 0;
  while (activity[dayKey(day)]) {
    streak += 1;
    day = addDays(day, -1);
  }
  return streak;
}
