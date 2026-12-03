import { addDays } from '../lib/format';
import { preferencesStore } from './preferences';
import { allLessonsWithProgress, withProgress } from './progress';
import { buildSchedule } from './schedule';
import { student } from './student';
import { subjects } from './subjects';
import type { LessonWithProgress, ScheduleItem, Student, Subject } from './types';

/** Simulated network latency so loading states are exercised like a real backend. */
const network = () => new Promise((resolve) => setTimeout(resolve, 260 + Math.random() * 240));

export interface SubjectProgress extends Subject {
  focus: boolean;
  lessonsDone: number;
  lessonsTotal: number;
}

export interface DashboardData {
  student: Student;
  weeklyGoalMinutes: number;
  continueLesson: LessonWithProgress;
  recent: LessonWithProgress[];
  subjects: SubjectProgress[];
  upcoming: ScheduleItem[];
}

function subjectProgress(): SubjectProgress[] {
  const { focusSubjects } = preferencesStore.get();
  const lessons = allLessonsWithProgress();
  return subjects
    .map((s) => {
      const own = lessons.filter((l) => l.subjectId === s.id);
      return {
        ...s,
        focus: focusSubjects.includes(s.id),
        lessonsDone: own.filter((l) => l.status === 'completed').length,
        lessonsTotal: own.length,
      };
    })
    .sort((a, b) => Number(b.focus) - Number(a.focus));
}

function byLastOpened(a: LessonWithProgress, b: LessonWithProgress) {
  return (b.progress.lastOpenedAt ?? '').localeCompare(a.progress.lastOpenedAt ?? '');
}

export async function fetchDashboard(): Promise<DashboardData> {
  await network();
  const now = new Date();
  const lessons = allLessonsWithProgress();
  const opened = lessons.filter((l) => l.progress.lastOpenedAt).sort(byLastOpened);
  const continueLesson = opened.find((l) => l.status === 'in-progress') ?? lessons.find((l) => l.status !== 'completed') ?? opened[0];
  return {
    student,
    weeklyGoalMinutes: preferencesStore.get().weeklyGoalHours * 60,
    continueLesson,
    recent: opened.filter((l) => l.id !== continueLesson.id).slice(0, 5),
    subjects: subjectProgress(),
    upcoming: buildSchedule(now)
      .filter((item) => item.start > now && item.start < addDays(now, 3))
      .slice(0, 5),
  };
}

export async function fetchLessons(): Promise<{ lessons: LessonWithProgress[]; subjects: SubjectProgress[] }> {
  await network();
  return { lessons: allLessonsWithProgress(), subjects: subjectProgress() };
}

export async function fetchLesson(id: string): Promise<LessonWithProgress> {
  await network();
  return withProgress(id);
}

export async function fetchSchedule(): Promise<ScheduleItem[]> {
  await network();
  return buildSchedule();
}
