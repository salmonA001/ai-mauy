import styles from './Logo.module.css';

export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg className={styles.mark} width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect className={styles.markBg} width="32" height="32" rx="8" />
      <path
        className={styles.markStroke}
        d="M9 22v-8.5a3.25 3.25 0 0 1 6.5 0V22m0-8.5a3.25 3.25 0 0 1 6.5 0V22"
        fill="none"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle className={styles.markDot} cx="23.5" cy="9" r="2.2" />
    </svg>
  );
}

export function Logo({ showWordmark = true }: { showWordmark?: boolean }) {
  return (
    <span className={styles.logo}>
      <LogoMark />
      {showWordmark && (
        <span className={styles.wordmark}>
          Muay <span>Tutor</span>
        </span>
      )}
    </span>
  );
}
