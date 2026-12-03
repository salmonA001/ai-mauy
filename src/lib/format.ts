const dayFormatter = new Intl.DateTimeFormat('th-TH', { weekday: 'long', day: 'numeric', month: 'long' });
const shortDayFormatter = new Intl.DateTimeFormat('th-TH', { weekday: 'short', day: 'numeric', month: 'short' });
const weekdayFormatter = new Intl.DateTimeFormat('th-TH', { weekday: 'long' });
const timeFormatter = new Intl.DateTimeFormat('th-TH', { hour: '2-digit', minute: '2-digit' });
const relativeFormatter = new Intl.RelativeTimeFormat('th', { numeric: 'auto' });

export const formatDay = (date: Date) => dayFormatter.format(date);
export const formatShortDay = (date: Date) => shortDayFormatter.format(date);
export const formatWeekday = (date: Date) => weekdayFormatter.format(date);
export const formatTime = (date: Date) => timeFormatter.format(date);

export function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/** Monday 00:00 of the week containing `date`. */
export function startOfWeek(date: Date): Date {
  const d = startOfDay(date);
  const offset = (d.getDay() + 6) % 7;
  return addDays(d, -offset);
}

export function isSameDay(a: Date, b: Date): boolean {
  return startOfDay(a).getTime() === startOfDay(b).getTime();
}

/** "วันนี้", "พรุ่งนี้", or the weekday + date. */
export function formatDayLabel(date: Date, now = new Date()): string {
  const diff = Math.round((startOfDay(date).getTime() - startOfDay(now).getTime()) / 86_400_000);
  if (diff === 0) return 'วันนี้';
  if (diff === 1) return 'พรุ่งนี้';
  if (diff === -1) return 'เมื่อวาน';
  return formatDay(date);
}

export function formatRelative(iso: string, now = new Date()): string {
  const seconds = (new Date(iso).getTime() - now.getTime()) / 1000;
  const minutes = seconds / 60;
  const hours = minutes / 60;
  const days = Math.round((startOfDay(new Date(iso)).getTime() - startOfDay(now).getTime()) / 86_400_000);
  if (Math.abs(minutes) < 1) return 'เมื่อสักครู่';
  if (Math.abs(hours) < 1) return relativeFormatter.format(Math.round(minutes), 'minute');
  if (days === 0) return relativeFormatter.format(Math.round(hours), 'hour');
  if (Math.abs(days) < 7) return relativeFormatter.format(days, 'day');
  return relativeFormatter.format(Math.round(days / 7), 'week');
}

export function formatMinutes(total: number): string {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (hours === 0) return `${minutes} นาที`;
  if (minutes === 0) return `${hours} ชม.`;
  return `${hours} ชม. ${minutes} นาที`;
}

export function greeting(now = new Date()): string {
  const h = now.getHours();
  if (h >= 5 && h < 12) return 'สวัสดีตอนเช้า';
  if (h >= 12 && h < 17) return 'สวัสดีตอนบ่าย';
  if (h >= 17 && h < 22) return 'สวัสดีตอนเย็น';
  return 'สวัสดี';
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
