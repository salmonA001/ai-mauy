import type { Profile, SubjectId } from '../data/types';

export type LearningMode = 'explain' | 'guide' | 'practice' | 'summary';

interface AttachmentBase {
  id: string;
  name: string;
  size: number;
}

/** Images go to Claude with the message they were sent in; text files travel as their contents. */
export type Attachment = (AttachmentBase & { kind: 'image' }) | (AttachmentBase & { kind: 'file'; text: string });

/** How an assistant message ended: in full, stopped by the student, or cut at the length limit. */
export type Ending = 'complete' | 'stopped' | 'truncated';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  attachments: Attachment[];
  /** Subject and mode in effect when the message was sent. */
  subjectId: SubjectId | null;
  mode: LearningMode;
  ending: Ending;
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
  profile: Profile;
}

/** The model boundary. `onText` receives the whole answer so far; resolves with the final text. */
export interface TutorService {
  stream(request: TutorRequest, onText: (text: string) => void, signal: AbortSignal): Promise<{ text: string; truncated: boolean }>;
}
