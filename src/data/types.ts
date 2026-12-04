import type { Grade, Level } from './grades';

export type SubjectId = 'math' | 'science' | 'physics' | 'chemistry' | 'english' | 'computing';

export interface Subject {
  id: SubjectId;
  name: string;
  /** The school levels that teach it. */
  levels: Level[];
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

/** What the student told Muay at welcome. */
export interface Profile {
  nickname: string;
  grade: Grade;
  weeklyGoalHours: number;
  focusSubjects: SubjectId[];
}
