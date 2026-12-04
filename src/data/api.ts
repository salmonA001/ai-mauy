import { addDays, startOfWeek } from '../lib/format';
import { activityStore, minutesBetween, streakDays } from './activity';
import { preparesForTcas } from './grades';
import { getProfile } from './profile';
import { allLessonsWithProgress, withProgress } from './progress';
import { sessionsStore } from './sessions';
import { subjects, subjectsFor } from './subjects';
import { nextTcasDate, type TcasDate } from './tcas';
import type { LessonWithProgress, Profile, StudySession, Subject } from './types';

export interface SubjectProgress extends Subject {
  focus: boolean;
  lessonsDone: number;
  lessonsTotal: number;
}

export interface DashboardData {
  profile: Profile;
  weeklyGoalMinutes: number;
  minutesThisWeek: number;
  streakDays: number;
  /** The lesson to pick up: one in progress, else the next one in a focus subject. None before the student has lessons. */
  nextLesson: LessonWithProgress | undefined;
  resuming: boolean;
  recent: LessonWithProgress[];
  subjects: SubjectProgress[];
  upcoming: StudySession[];
  nextExam: TcasDate | undefined;
}

function subjectProgress(): SubjectProgress[] {
  const { grade, focusSubjects } = getProfile();
  const lessons = allLessonsWithProgress();
  const offered = subjectsFor(grade);
  // The grade's subjects, plus any the student kept lessons in from an earlier grade
  return subjects
    .filter((s) => offered.includes(s) || lessons.some((l) => l.subjectId === s.id))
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
  const now = new Date();
  const profile = getProfile();
  const activity = activityStore.get();
  const lessons = allLessonsWithProgress();
  const opened = lessons.filter((l) => l.progress.lastOpenedAt).sort(byLastOpened);
  const inProgress = opened.find((l) => l.status === 'in-progress');
  const nextLesson =
    inProgress ??
    lessons.find((l) => l.status === 'not-started' && profile.focusSubjects.includes(l.subjectId)) ??
    lessons.find((l) => l.status === 'not-started') ??
    opened[0];
  return {
    profile,
    weeklyGoalMinutes: profile.weeklyGoalHours * 60,
    minutesThisWeek: minutesBetween(activity, startOfWeek(now), addDays(startOfWeek(now), 7)),
    streakDays: streakDays(activity, now),
    nextLesson,
    resuming: nextLesson !== undefined && nextLesson === inProgress,
    recent: opened.filter((l) => l.id !== nextLesson?.id).slice(0, 5),
    subjects: subjectProgress(),
    upcoming: sessionsStore
      .get()
      .filter((s) => new Date(s.start).getTime() + s.minutes * 60_000 > now.getTime())
      .slice(0, 5),
    nextExam: preparesForTcas(profile.grade) ? nextTcasDate(now) : undefined,
  };
}

export async function fetchLessons(): Promise<{ lessons: LessonWithProgress[]; subjects: SubjectProgress[] }> {
  return { lessons: allLessonsWithProgress(), subjects: subjectProgress() };
}

export async function fetchLesson(id: string): Promise<LessonWithProgress> {
  return withProgress(id);
}
