import { useEffect, useRef, type ReactNode } from 'react';
import { cx } from '../../lib/cx';
import styles from './Dialog.module.css';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  /** id of the element that names the dialog */
  labelledBy: string;
  variant?: 'center' | 'sheet';
  className?: string;
  children: ReactNode;
}

/** Modal built on native <dialog>: focus trapping, Escape and top-layer stacking come for free. */
export function Dialog({ open, onClose, labelledBy, variant = 'center', className, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current!;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      className={cx(styles.dialog, styles[variant], className)}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {open && children}
    </dialog>
  );
}
