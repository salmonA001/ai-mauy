import { useEffect, useState } from 'react';
import { attachmentFromFile, MAX_ATTACHMENTS, MAX_FILE_BYTES, releasePreview } from '../../tutor/attachments';
import type { Attachment } from '../../tutor/types';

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

  function addFiles(files: FileList | File[]) {
    const list = Array.from(files);
    const room = MAX_ATTACHMENTS - attachments.length;
    const tooBig = list.filter((f) => f.size > MAX_FILE_BYTES);
    const accepted = list.filter((f) => f.size <= MAX_FILE_BYTES).slice(0, room);
    if (tooBig.length > 0) setError(`ไฟล์ ${tooBig[0].name} ใหญ่เกิน 10 MB`);
    else if (accepted.length < list.length) setError(`แนบได้สูงสุด ${MAX_ATTACHMENTS} ไฟล์ต่อข้อความ`);
    setAttachments((prev) => [...prev, ...accepted.map(attachmentFromFile)]);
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
