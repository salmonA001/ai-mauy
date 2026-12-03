import { FileText, X } from 'lucide-react';
import { formatFileSize } from '../../lib/format';
import { previewUrl } from '../../tutor/attachments';
import type { Attachment } from '../../tutor/types';
import styles from './Composer.module.css';

/** Thumbnail for images with a live preview, a file chip for everything else. */
export function AttachmentPreview({ attachment, onRemove }: { attachment: Attachment; onRemove?: () => void }) {
  const url = attachment.kind === 'image' ? previewUrl(attachment.id) : undefined;
  const remove = onRemove && (
    <button type="button" className={styles.remove} onClick={onRemove} aria-label={`นำ ${attachment.name} ออก`}>
      <X aria-hidden />
    </button>
  );

  if (url) {
    return (
      <div className={styles.thumb}>
        <img src={url} alt={attachment.name} />
        {remove}
      </div>
    );
  }
  return (
    <div className={styles.file}>
      <span className={styles.fileIcon}>
        <FileText aria-hidden />
      </span>
      <span className={styles.fileText}>
        <span className={styles.fileName}>{attachment.name}</span>
        <span className={styles.fileSize}>{formatFileSize(attachment.size)}</span>
      </span>
      {remove}
    </div>
  );
}
