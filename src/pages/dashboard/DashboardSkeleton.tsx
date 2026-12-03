import { Skeleton } from '../../components/ui/Skeleton';
import styles from './Dashboard.module.css';

export function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="กำลังโหลด">
      <div className={styles.greeting}>
        <div>
          <Skeleton width={160} height={14} />
          <Skeleton width={320} height={36} style={{ marginTop: 10 }} />
          <Skeleton width={420} height={14} style={{ marginTop: 16, maxWidth: '100%' }} />
        </div>
        <Skeleton height={48} />
      </div>
      <Skeleton width={140} height={16} style={{ marginBottom: 14 }} />
      <Skeleton height={248} style={{ borderRadius: 12 }} />
      <div className={styles.columns}>
        <div>
          <Skeleton width={120} height={16} style={{ marginBottom: 18 }} />
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} height={44} style={{ marginBottom: 16 }} />
          ))}
        </div>
        <div>
          <Skeleton width={140} height={16} style={{ marginBottom: 18 }} />
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} height={40} style={{ marginBottom: 18 }} />
          ))}
        </div>
      </div>
    </div>
  );
}
