import { Check } from 'lucide-react';
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../../lib/cx';
import styles from './Menu.module.css';

interface TriggerProps {
  id: string;
  'aria-haspopup': 'menu';
  'aria-expanded': boolean;
  'aria-controls': string;
  onClick: () => void;
  onKeyDown: (e: KeyboardEvent) => void;
}

interface MenuProps {
  trigger: (props: TriggerProps) => ReactNode;
  children: ReactNode;
  label: string;
  side?: 'top' | 'bottom';
  align?: 'start' | 'end';
  className?: string;
}

const CloseContext = createContext<() => void>(() => {});

const items = (el: HTMLElement | null) => Array.from(el?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? []);

/** Accessible dropdown menu: click or arrow keys to open, arrows to move, Escape to close. */
export function Menu({ trigger, children, label, side = 'bottom', align = 'start', className }: MenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const focusFirst = useRef(false);
  const id = useId();

  const close = useCallback(
    (restoreFocus = true) => {
      setOpen(false);
      if (restoreFocus) rootRef.current?.querySelector<HTMLElement>(`[id="${id}-trigger"]`)?.focus();
    },
    [id],
  );

  useEffect(() => {
    if (!open) return;
    if (focusFirst.current) items(popoverRef.current)[0]?.focus();
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open, close]);

  const onTriggerKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      focusFirst.current = true;
      setOpen(true);
    }
  };

  const onMenuKeyDown = (e: KeyboardEvent) => {
    const list = items(popoverRef.current);
    const index = list.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      list[(index + 1) % list.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      list[(index - 1 + list.length) % list.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      list[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      list[list.length - 1]?.focus();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'Tab') {
      close(false);
    }
  };

  return (
    <div ref={rootRef} className={cx(styles.root, className)}>
      {trigger({
        id: `${id}-trigger`,
        'aria-haspopup': 'menu',
        'aria-expanded': open,
        'aria-controls': `${id}-menu`,
        onClick: () => {
          focusFirst.current = false;
          setOpen((v) => !v);
        },
        onKeyDown: onTriggerKeyDown,
      })}
      {open && (
        <div
          ref={popoverRef}
          id={`${id}-menu`}
          role="menu"
          aria-label={label}
          className={cx(styles.popover, styles[side], styles[align])}
          onKeyDown={onMenuKeyDown}
        >
          <CloseContext.Provider value={close}>{children}</CloseContext.Provider>
        </div>
      )}
    </div>
  );
}

interface MenuItemProps {
  onSelect: () => void;
  icon?: ReactNode;
  hint?: string;
  danger?: boolean;
  children: ReactNode;
}

export function MenuItem({ onSelect, icon, hint, danger, children }: MenuItemProps) {
  const close = useContext(CloseContext);
  return (
    <button
      type="button"
      role="menuitem"
      tabIndex={-1}
      className={cx(styles.item, danger && styles.itemDanger)}
      onClick={() => {
        close();
        onSelect();
      }}
    >
      {icon}
      <span className={styles.itemBody}>
        {children}
        {hint && <span className={styles.itemHint}>{hint}</span>}
      </span>
    </button>
  );
}

interface MenuRadioItemProps extends Omit<MenuItemProps, 'danger'> {
  checked: boolean;
}

export function MenuRadioItem({ onSelect, icon, hint, checked, children }: MenuRadioItemProps) {
  const close = useContext(CloseContext);
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={checked}
      tabIndex={-1}
      className={styles.item}
      onClick={() => {
        close();
        onSelect();
      }}
    >
      {icon}
      <span className={styles.itemBody}>
        {children}
        {hint && <span className={styles.itemHint}>{hint}</span>}
      </span>
      {checked && <Check className={styles.check} aria-hidden />}
    </button>
  );
}

export function MenuLabel({ children }: { children: ReactNode }) {
  return (
    <div className={styles.label} role="presentation">
      {children}
    </div>
  );
}

export function MenuSeparator() {
  return <div className={styles.separator} role="separator" />;
}
