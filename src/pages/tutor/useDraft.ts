import { useEffect, useState } from 'react';
import {
  attachmentFromFile,
  isImage,
  MAX_ATTACHMENTS,
  MAX_IMAGE_BYTES,
  MAX_TEXT_BYTES,
  releasePreview,
  TEXT_FILE_EXTENSIONS,
} from '../../tutor/attachments';
import type { Attachment } from '../../tutor/types';

/** Why a file can't be attached, or null when it can. */
function rejection(file: File): string | null {
  if (isImage(file)) return file.size > MAX_IMAGE_BYTES ? `รูป ${file.name} ใหญ่เกิน 10 MB` : null;
  const readable = TEXT_FILE_EXTENSIONS.some((ext) => file.name.toLowerCase().endsWith(ext));
  if (!readable) return `หมวยอ่านไฟล์ ${file.name} ไม่ได้ แนบรูปหรือไฟล์ข้อความแทน`;
  return file.size > MAX_TEXT_BYTES ? `ไฟล์ ${file.name} ใหญ่เกิน 100 KB` : null;
}

/** Text and attachments the student is composing, with upload limits enforced. */
export function useDraft() {
  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => setError(null), 4000);
    return () => clearTimeout(timer);
  }, [error]);

  async function addFiles(files: FileList | File[]) {
    const list = Array.from(files);
    const room = MAX_ATTACHMENTS - attachments.length;
    const problems = list.map(rejection).filter((p) => p !== null);
    const accepted = list.filter((f) => rejection(f) === null).slice(0, room);
    if (problems.length > 0) setError(problems[0]);
    else if (accepted.length < list.length) setError(`แนบได้สูงสุด ${MAX_ATTACHMENTS} ไฟล์ต่อข้อความ`);
    const added = await Promise.all(accepted.map(attachmentFromFile));
    setAttachments((prev) => [...prev, ...added]);
  }

  function removeAttachment(id: string) {
    releasePreview(id);
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  }

  /** After sending: previews stay alive because the sent message still shows them. */
  function reset() {
    setText('');
    setAttachments([]);
    setError(null);
  }

  const canSend = text.trim().length > 0 || attachments.length > 0;

  return { text, setText, attachments, addFiles, removeAttachment, reset, error, canSend };
}

export type Draft = ReturnType<typeof useDraft>;
