import type { Attachment } from './types';

/** Image files live only for this session; persisted messages keep their name and size. */
const images = new Map<string, { file: File; url: string }>();

export const MAX_ATTACHMENTS = 4;
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_TEXT_BYTES = 100 * 1024;
export const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];
/** Text-based files whose contents Muay can read. */
export const TEXT_FILE_EXTENSIONS = ['.txt', '.md', '.csv', '.py', '.js', '.ts', '.java', '.c', '.cpp'];

export function isImage(file: File): boolean {
  return IMAGE_TYPES.includes(file.type);
}

export async function attachmentFromFile(file: File): Promise<Attachment> {
  const id = crypto.randomUUID();
  if (isImage(file)) {
    images.set(id, { file, url: URL.createObjectURL(file) });
    return { id, kind: 'image', name: file.name, size: file.size };
  }
  return { id, kind: 'file', name: file.name, size: file.size, text: await file.text() };
}

export function previewUrl(attachmentId: string): string | undefined {
  return images.get(attachmentId)?.url;
}

export function imageFile(attachmentId: string): File | undefined {
  return images.get(attachmentId)?.file;
}

export function releasePreview(attachmentId: string): void {
  const image = images.get(attachmentId);
  if (image) URL.revokeObjectURL(image.url);
  images.delete(attachmentId);
}
