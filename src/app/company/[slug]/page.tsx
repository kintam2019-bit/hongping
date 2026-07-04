'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import StarRating from '@/components/StarRating';
import ReviewCard from '@/components/ReviewCard';
import SkeletonCard from '@/components/SkeletonCard';
import EmptyState from '@/components/EmptyState';
import type { CompanyDetail, ReviewItem } from '@/lib/types';
import styles from './page.module.css';

type SortMode = 'latest' | 'highest' | 'lowest';

export default function CompanyDetailPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [company, setCompany] = useState<CompanyDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<SortMode>('latest');
  const [notFound, setNotFound] = useState(false);
  const [showAbout, setShowAbout] = useState(false);

  // Fetch company from API
  useEffect(() => {
    setLoading(true);
    fetch(`/api/companies/${slug}`)
      .then((res) => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then((data: CompanyDetail) => {
        setCompany(data);
        setNotFound(false);
        setLoading(false);
      })
      .catch(() => {
        setNotFound(true);
        setLoading(false);
      });
  }, [slug]);

  // Set document title
  useEffect(() => {
    if (company) {
      document.title = `${company.name} 嘅評價 | 評．香港`;
    }
  }, [company]);

  // Filter + sort logic
  const sortedReviews = company
    ? [...company.reviews].sort((a, b) => {
        if (sortBy === 'highest') return b.rating - a.rating;
        if (sortBy === 'lowest') return a.rating - b.rating;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      })
    : [];

  if (loading) {
    return (
      <div className={styles.page}>
        <div className="container">
          <div className={styles.headerSkeleton}>
            <div className={styles.skelLogo} />
            <div className={styles.skelHeaderRight}>
              <div className={styles.skelLine} style={{ width: '240px', height: 28 }} />
              <div className={styles.skelLine} style={{ width: '120px', height: 18, marginTop: 8 }} />
              <div className={styles.skelLine} style={{ width: '180px', height: 16, marginTop: 8 }} />
              <div className={styles.skelButton} />
            </div>
          </div>
          <div className={styles.feed}>
            {Array.from({ length: 3 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !company) {
    return (
      <div className={styles.page}>
        <div className="container">
          <div className={styles.notFound}>
            <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <circle cx="60" cy="45" r="24" stroke="var(--text-tertiary)" strokeWidth="2.5" fill="none" />
              <line x1="50" y1="40" x2="56" y2="45" stroke="var(--text-tertiary)" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="56" y1="40" x2="50" y2="45" stroke="var(--text-tertiary)" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="64" y1="40" x2="70" y2="45" stroke="var(--text-tertiary)" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="70" y1="40" x2="64" y2="45" stroke="var(--text-tertiary)" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M52 54 C56 50, 64 50, 68 54" stroke="var(--text-tertiary)" strokeWidth="2" strokeLinecap="round" fill="none" />
              <rect x="42" y="72" width="36" height="36" rx="10" stroke="var(--text-tertiary)" strokeWidth="2.5" fill="none" />
              <circle cx="94" cy="30" r="18" stroke="var(--border-primary)" strokeWidth="2" fill="var(--bg-card)" />
              <text x="94" y="36" textAnchor="middle" fill="var(--text-tertiary)" fontSize="22" fontWeight="600" fontFamily="Inter, sans-serif">404</text>
              <line x1="114" y1="46" x2="108" y2="54" stroke="var(--border-primary)" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <h1 className={styles.notFoundTitle}>公司未找到</h1>
            <p className={styles.notFoundSub}>呢間公司暫時未收錄喺我哋平台，或者連結有誤。</p>
            <Link href="/" className={styles.backBtn}>← 返回首頁</Link>
          </div>
        </div>
      </div>
    );
  }

  const reviewItems: ReviewItem[] = company.reviews.map((r) => ({
    id: r.id,
    companyId: company.id,
    company: {
      name: company.name,
      category: company.category,
      logoUrl: company.logoUrl,
    },
    author: r.author,
    rating: r.rating,
    title: r.title,
    content: r.content,
    createdAt: r.createdAt,
  }));

  const sortedReviewItems = sortedReviews.map((r) => ({
    id: r.id,
    companyId: company.id,
    company: {
      name: company.name,
      category: company.category,
      logoUrl: company.logoUrl,
    },
    author: r.author,
    rating: r.rating,
    title: r.title,
    content: r.content,
    createdAt: r.createdAt,
  }));

  return (
    <div className={styles.page}>
      <div className="container">
        {/* Breadcrumb */}
        <nav className={styles.breadcrumb} aria-label="您嘅位置">
          <Link href="/" className={styles.breadcrumbLink}>首頁</Link>
          <span className={styles.breadcrumbSep}>/</span>
          <span className={styles.breadcrumbCurrent}>{company.category}</span>
          <span className={styles.breadcrumbSep}>/</span>
          <span className={styles.breadcrumbCurrent}>{company.name}</span>
        </nav>

        {/* Company Header */}
        <header className={styles.companyHeader}>
          <div className={styles.headerLogo}>
            {company.logoUrl ? (
              <img
                src={company.logoUrl}
                alt={`${company.name} logo`}
                className={styles.headerLogoImg}
                style={{ width: 88, height: 88, borderRadius: 16, objectFit: 'cover' }}
              />
            ) : (
              <div className={styles.headerLogoImg}>
                <svg width="88" height="88" viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="88" height="88" rx="16" fill="var(--primary-bg)" />
                  <text x="44" y="56" textAnchor="middle" fill="var(--primary)" fontSize="40" fontWeight="700" fontFamily="Inter, sans-serif">
                    {company.name.charAt(0)}
                  </text>
                </svg>
              </div>
            )}
          </div>

          <div className={styles.headerMeta}>
            <div className={styles.headerTop}>
              <div>
                <h1 className={styles.companyTitle}>{company.name}</h1>
                <span className={styles.companyCategory}>{company.category}</span>
                {company.description && (
                  <p className={styles.companyDescription}>{company.description}</p>
                )}
              </div>
              <div className={styles.headerRating}>
                <div className={styles.headerRatingStars}>
                  <StarRating rating={company.averageRating} size="lg" />
                </div>
                <span className={styles.headerRatingScore}>{company.averageRating.toFixed(1)}</span>
                <span className={styles.headerRatingCount}>
                  {company.totalReviews.toLocaleString()} 則評價
                </span>
              </div>
            </div>

            {/* Contact info */}
            <div className={styles.companyInfoRow}>
              {company.address && (
                <span className={styles.companyInfoItem}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  {company.address}
                </span>
              )}
              {company.phone && (
                <span className={styles.companyInfoItem}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  {company.phone}
                </span>
              )}
              {company.website && (
                <a href={company.website} target="_blank" rel="noopener noreferrer" className={styles.companyInfoLink}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="2" y1="12" x2="22" y2="12" />
                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                  </svg>
                  官方網站
                </a>
              )}
            </div>

            {/* About section toggle */}
            {company.about && (
              <div className={styles.aboutSection}>
                <button
                  className={styles.aboutToggle}
                  onClick={() => setShowAbout(!showAbout)}
                  aria-expanded={showAbout}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="16" x2="12" y2="12" />
                    <line x1="12" y1="8" x2="12.01" y2="8" />
                  </svg>
                  {showAbout ? '收起詳細介紹' : '查看詳細介紹'}
                </button>
                {showAbout && (
                  <div className={styles.aboutContent}>
                    {company.about.split('\n').map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className={styles.ctaRow}>
              <Link href={`/company/${company.id}/review`} className={styles.ctaBtn}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                撰寫評論
              </Link>
              <button className={styles.shareBtn}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
                分享
              </button>
            </div>
          </div>
        </header>

        {/* Sort & Filter Bar */}
        <div className={styles.sortBar}>
          <div className={styles.sortLeft}>
            <label htmlFor="sort-select" className={styles.sortLabel}>排序：</label>
            <select
              id="sort-select"
              className={styles.sortSelect}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortMode)}
            >
              <option value="latest">最新評價</option>
              <option value="highest">最高分</option>
              <option value="lowest">最低分</option>
            </select>
          </div>
          <div className={styles.sortRight}>
            <span className={styles.sortCount}>
              共 <strong>{company.reviews.length}</strong> 則評價
            </span>
          </div>
        </div>

        {/* Review Feed */}
        {sortedReviewItems.length > 0 ? (
          <div className={styles.feed}>
            {sortedReviewItems.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        ) : (
          <div className={styles.emptyWrapper}>
            <EmptyState companyName={company.name} companyId={company.id} />
          </div>
        )}

        {/* Footer */}
        <div className={styles.footerNav}>
          <Link href="/" className={styles.footerLink}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            返回所有評價
          </Link>
        </div>
      </div>
    </div>
  );
}
