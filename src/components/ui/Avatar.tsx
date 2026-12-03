import styles from './Avatar.module.css';

export function Avatar({ name, size = 32 }: { name: string; size?: number }) {
  return (
    <span className={styles.avatar} style={{ width: size, height: size, fontSize: size * 0.42 }} aria-hidden>
      {name.slice(0, 1)}
    </span>
  );
}
