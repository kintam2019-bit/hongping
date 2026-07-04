import Link from 'next/link';
import StarRating from './StarRating';
import type { ReviewItem } from '@/lib/types';
import styles from './ReviewCard.module.css';

interface Props {
  review: ReviewItem;
  href?: string;
}

export default function ReviewCard({ review, href }: Props) {
  const { company, author, rating, title, content, createdAt } = review;

  const card = (
    <article className={`${styles.card} ${href ? styles.clickable : ''}`}>
      {/* Company header */}
      <div className={styles.companyRow}>
        <div className={styles.companyLogo}>
          {company.logoUrl ? (
            <img
              src={company.logoUrl}
              alt={`${company.name} logo`}
              className={styles.logoImg}
              style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover' }}
            />
          ) : (
            <div className={styles.logoImg}>
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="40" height="40" rx="8" fill="var(--primary-bg)" />
                <text x="20" y="26" textAnchor="middle" fill="var(--primary)" fontSize="18" fontWeight="600" fontFamily="Inter, sans-serif">
                  {company.name.charAt(0)}
                </text>
              </svg>
            </div>
          )}
        </div>
        <div className={styles.companyInfo}>
          <h3 className={styles.companyName}>{company.name}</h3>
          <span className={styles.category}>{company.category}</span>
        </div>
      </div>

      {/* User + rating */}
      <div className={styles.userRow}>
        <div className={styles.userInfo}>
          <span className={styles.userName}>{author}</span>
          <span className={styles.time}>
            {new Date(createdAt).toLocaleDateString('zh-HK', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })}
          </span>
        </div>
        <StarRating rating={rating} size="sm" showScore />
      </div>

      {/* Title */}
      <h4 className={styles.title}>{title}</h4>

      {/* Content */}
      <p className={styles.content}>{content}</p>
    </article>
  );

  if (href) {
    return (
      <Link href={href} className={styles.linkWrap} aria-label={`查看 ${company.name} 詳情`}>
        {card}
      </Link>
    );
  }

  return card;
}
