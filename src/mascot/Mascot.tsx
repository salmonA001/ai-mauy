import { useEffect, useRef, useState } from 'react';
import { cx } from '../lib/cx';
import styles from './Mascot.module.css';
import type { Expression, Framing, MascotHandle } from './scene';

export type { Expression, Framing };

interface MascotProps {
  expression?: Expression;
  framing?: Framing;
  /** Accessible description of what Muay is doing. */
  label: string;
  className?: string;
}

/**
 * Muay, the 3D tutor companion. three.js is loaded on demand so screens without her stay light.
 * Size comes from `className`; the canvas fills it.
 */
export function Mascot({ expression = 'idle', framing = 'portrait', label, className }: MascotProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<MascotHandle | null>(null);
  const expressionRef = useRef(expression);
  const [ready, setReady] = useState(false);

  expressionRef.current = expression;

  useEffect(() => {
    let cancelled = false;
    import('./scene').then(({ mountMascot }) => {
      if (cancelled) return;
      handleRef.current = mountMascot(containerRef.current!, {
        framing,
        expression: expressionRef.current,
        onReady: () => setReady(true),
      });
    });
    return () => {
      cancelled = true;
      handleRef.current?.dispose();
      handleRef.current = null;
      setReady(false);
    };
  }, [framing]);

  useEffect(() => {
    handleRef.current?.setExpression(expression);
  }, [expression]);

  return <div ref={containerRef} role="img" aria-label={label} className={cx(styles.mascot, ready && styles.ready, className)} />;
}
