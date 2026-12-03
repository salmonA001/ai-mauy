import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { cx } from '../../lib/cx';
import styles from './Button.module.css';

type Variant = 'primary' | 'secondary' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

interface StyleProps {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
}

function buttonClass(variant: Variant, size: Size, className?: string) {
  return cx(styles.button, styles[variant], styles[size], className);
}

export function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  className,
  children,
  type = 'button',
  ...rest
}: StyleProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={buttonClass(variant, size, className)} {...rest}>
      {icon}
      {children}
    </button>
  );
}

export function ButtonLink({ variant = 'secondary', size = 'md', icon, className, children, ...rest }: StyleProps & LinkProps) {
  return (
    <Link className={buttonClass(variant, size, className)} {...rest}>
      {icon}
      {children}
    </Link>
  );
}

/** `bottom-end` right-aligns the tooltip, for buttons at the end edge of the screen. */
type TooltipSide = 'top' | 'bottom' | 'bottom-end' | 'right';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Accessible name, also shown as tooltip. */
  label: string;
  size?: 'sm' | 'md' | 'lg';
  tooltip?: TooltipSide | false;
  ref?: Ref<HTMLButtonElement>;
}

export function IconButton({ label, size = 'md', tooltip = 'bottom', className, type = 'button', ...rest }: IconButtonProps) {
  const sizeClass = { sm: styles.iconSm, md: styles.iconMd, lg: styles.iconLg }[size];
  return (
    <button
      type={type}
      aria-label={label}
      data-tooltip={tooltip ? label : undefined}
      data-tooltip-side={tooltip || undefined}
      className={cx(styles.icon, sizeClass, className)}
      {...rest}
    />
  );
}
