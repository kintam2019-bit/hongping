import styles from './StarRating.module.css';

interface Props {
  rating: number;  // 1–5, supports 0.5 increments
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onChange?: (val: number) => void;
  showScore?: boolean;
  count?: number;
}

export default function StarRating({
  rating,
  size = 'md',
  interactive = false,
  onChange,
  showScore = false,
  count,
}: Props) {
  const stars: React.ReactNode[] = [];
  const starSize = size === 'sm' ? '1rem' : size === 'lg' ? '1.75rem' : '1.25rem';

  for (let i = 1; i <= 5; i++) {
    const filled = rating >= i;
    const half = !filled && rating >= i - 0.5;

    if (interactive) {
      stars.push(
        <button
          key={i}
          type="button"
          className={styles.interactiveStar}
          style={{ fontSize: starSize }}
          onClick={() => onChange?.(i)}
          aria-label={`${i} 星`}
        >
          ★
        </button>
      );
    } else if (half) {
      stars.push(
        <span key={i} className={styles.halfStar} style={{ fontSize: starSize }}>
          <span className={styles.halfBg}>★</span>
          <span className={styles.halfFg} style={{ width: '50%' }}>★</span>
        </span>
      );
    } else {
      stars.push(
        <span
          key={i}
          className={filled ? styles.filled : styles.empty}
          style={{ fontSize: starSize }}
        >
          ★
        </span>
      );
    }
  }

  return (
    <span className={`${styles.wrapper} ${interactive ? styles.interactive : ''}`}>
      <span className={styles.stars} style={interactive ? { direction: 'rtl' } : undefined}>
        {stars}
      </span>
      {showScore && (
        <span className={styles.score}>{rating.toFixed(1)}</span>
      )}
      {count !== undefined && (
        <span className={styles.count}>({count.toLocaleString()})</span>
      )}
    </span>
  );
}
