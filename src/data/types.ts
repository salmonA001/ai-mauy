export type SubjectId = 'math' | 'physics' | 'chemistry' | 'english' | 'computing';

export interface Subject {
  id: SubjectId;
  name: string;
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

/** A study session the student planned. */
export interface StudySession {
  id: string;
  subjectId: SubjectId;
  title: string;
  /** ISO date-time. */
  start: string;
  minutes: number;
}

export const grades = ['ม.4', 'ม.5', 'ม.6'] as const;
export type Grade = (typeof grades)[number];

/** What the student told Muay at welcome. */
export interface Profile {
  nickname: string;
  grade: Grade;
  weeklyGoalHours: number;
  focusSubjects: SubjectId[];
}
