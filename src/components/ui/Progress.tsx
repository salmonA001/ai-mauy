import type { CSSProperties } from 'react';
import { cx } from '../../lib/cx';
import styles from './Progress.module.css';

interface ProgressProps {
  /** 0–1 */
  value: number;
  label: string;
  tone?: 'accent' | 'neutral';
  className?: string;
}

export function Progress({ value, label, tone = 'accent', className }: ProgressProps) {
  const ratio = Math.min(1, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(ratio * 100)}
      className={cx(styles.track, ratio === 1 && styles.complete, tone === 'neutral' && styles.neutral, className)}
      style={{ '--ratio': ratio } as CSSProperties}
    >
      <div className={styles.fill} />
    </div>
  );
}
