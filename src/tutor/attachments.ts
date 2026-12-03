import type { Attachment } from './types';

/** Image previews live only for this session; persisted messages keep attachment metadata alone. */
const previews = new Map<string, string>();

export const MAX_ATTACHMENTS = 4;
export const MAX_FILE_BYTES = 10 * 1024 * 1024;

export function attachmentFromFile(file: File): Attachment {
  const id = crypto.randomUUID();
  const kind = file.type.startsWith('image/') ? 'image' : 'file';
  if (kind === 'image') previews.set(id, URL.createObjectURL(file));
  return { id, kind, name: file.name, size: file.size };
}

export function previewUrl(attachmentId: string): string | undefined {
  return previews.get(attachmentId);
}

export function releasePreview(attachmentId: string): void {
  const url = previews.get(attachmentId);
  if (url) URL.revokeObjectURL(url);
  previews.delete(attachmentId);
}
