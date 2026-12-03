import { getSubject } from '../../data/subjects';
import type { SubjectId } from '../../data/types';
import { cx } from '../../lib/cx';
import styles from './SubjectMark.module.css';

/** Small colour swatch identifying a subject, optionally with its name. */
export function SubjectMark({ subjectId, showName = true, className }: { subjectId: SubjectId; showName?: boolean; className?: string }) {
  const subject = getSubject(subjectId);
  return (
    <span className={cx(styles.mark, styles[subjectId], className)}>
      <span
        className={styles.swatch}
        aria-hidden={showName}
        aria-label={showName ? undefined : subject.name}
        role={showName ? undefined : 'img'}
      />
      {showName && <span>{subject.name}</span>}
    </span>
  );
}
