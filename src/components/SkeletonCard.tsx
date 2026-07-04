import styles from './SkeletonCard.module.css';

export default function SkeletonCard() {
  return (
    <div className={styles.card} aria-hidden="true">
      {/* Company row */}
      <div className={styles.row}>
        <div className={styles.logo} />
        <div className={styles.col}>
          <div className={`${styles.line} ${styles.w60}`} />
          <div className={`${styles.line} ${styles.w40}`} style={{ height: 10, marginTop: 4 }} />
        </div>
      </div>

      {/* User row */}
      <div className={styles.row}>
        <div className={styles.row} style={{ gap: 8 }}>
          <div className={styles.avatar} />
          <div className={`${styles.line} ${styles.w30}`} />
          <div className={`${styles.line} ${styles.w20}`} />
        </div>
        <div className={`${styles.line} ${styles.w15}`} />
      </div>

      {/* Title */}
      <div className={`${styles.line} ${styles.w80}`} style={{ height: 18 }} />
      <div className={`${styles.line} ${styles.w90}`} style={{ height: 14, marginTop: 4 }} />

      {/* Content lines */}
      <div className={styles.contentBlock}>
        <div className={`${styles.line} ${styles.wFull}`} />
        <div className={`${styles.line} ${styles.wFull}`} />
        <div className={`${styles.line} ${styles.wFull}`} />
        <div className={`${styles.line} ${styles.w70}`} />
      </div>

      {/* Tags */}
      <div className={styles.row} style={{ gap: 8 }}>
        <div className={`${styles.tag} ${styles.w15}`} />
        <div className={`${styles.tag} ${styles.w20}`} />
        <div className={`${styles.tag} ${styles.w12}`} />
      </div>
    </div>
  );
}
