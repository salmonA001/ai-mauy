export type SubjectId = 'math' | 'physics' | 'chemistry' | 'english' | 'computing';

export interface Subject {
  id: SubjectId;
  name: string;
  course: string;
  totalUnits: number;
  completedUnits: number;
  currentUnit: string;
}

export interface LessonSection {
  id: string;
  title: string;
  /** Markdown with KaTeX math (`$…$`, `$$…$$`) and fenced code. */
  body: string;
}

export interface Lesson {
  id: string;
  subjectId: SubjectId;
  unit: string;
  title: string;
  minutes: number;
  summary: string;
  sections: LessonSection[];
}

export interface LessonProgress {
  completedSections: number;
  lastOpenedAt: string | null;
  completedAt: string | null;
}

export type LessonStatus = 'not-started' | 'in-progress' | 'completed';

export interface LessonWithProgress extends Lesson {
  progress: LessonProgress;
  status: LessonStatus;
  /** 0–1 */
  ratio: number;
}

export type ScheduleKind = 'class' | 'practice' | 'review' | 'reading' | 'quiz';

export interface ScheduleItem {
  id: string;
  subjectId: SubjectId;
  title: string;
  kind: ScheduleKind;
  start: Date;
  minutes: number;
  lessonId?: string;
}

export interface Student {
  firstName: string;
  lastName: string;
  nickname: string;
  grade: string;
  track: string;
  streakDays: number;
  minutesThisWeek: number;
}

export interface Preferences {
  onboarded: boolean;
  weeklyGoalHours: number;
  focusSubjects: SubjectId[];
}
