import type { CSSProperties } from 'react';
import { cx } from '../../lib/cx';
import styles from './Skeleton.module.css';

export function Skeleton({
  width = '100%',
  height = 14,
  className,
  style,
}: {
  width?: number | string;
  height?: number;
  className?: string;
  style?: CSSProperties;
}) {
  return <span aria-hidden className={cx(styles.skeleton, className)} style={{ width, height, ...style }} />;
}
