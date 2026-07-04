import SkeletonCard from '@/components/SkeletonCard';
import styles from './page.module.css';

export default function CompanyLoading() {
  return (
    <div className={styles.page}>
      <div className="container">
        {/* Skeleton header */}
        <div className={styles.headerSkeleton}>
          <div className={styles.skelLogo} />
          <div className={styles.skelHeaderRight}>
            <div className={styles.skelLine} style={{ width: '240px', height: 28 }} />
            <div className={styles.skelLine} style={{ width: '120px', height: 18, marginTop: 8 }} />
            <div className={styles.skelLine} style={{ width: '180px', height: 16, marginTop: 8 }} />
            <div className={styles.skelButton} />
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', padding: 'var(--space-5) 0' }}>
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
