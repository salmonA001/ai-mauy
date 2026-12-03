import type { SubjectId } from '../data/types';

export type LearningMode = 'explain' | 'guide' | 'practice' | 'summary';

export interface Attachment {
  id: string;
  kind: 'image' | 'file';
  name: string;
  size: number;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  attachments: Attachment[];
  /** Subject and mode in effect when the message was sent. */
  subjectId: SubjectId | null;
  mode: LearningMode;
  /** Assistant only: which phrasing of the answer this is (incremented by regenerate). */
  variant: number;
  /** Assistant only: the student stopped generation early. */
  stopped: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  subjectId: SubjectId | null;
  mode: LearningMode;
  createdAt: string;
  updatedAt: string;
  messages: Message[];
}

export interface TutorRequest {
  messages: Message[];
  subjectId: SubjectId | null;
  mode: LearningMode;
  variant: number;
}

/** The boundary a real model backend implements. Resolves when the reply is complete. */
export interface TutorService {
  stream(request: TutorRequest, onDelta: (text: string) => void, signal: AbortSignal): Promise<{ subjectId: SubjectId | null }>;
}
