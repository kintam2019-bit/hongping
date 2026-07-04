'use client';

import { useState, useEffect } from 'react';
import ReviewCard from '@/components/ReviewCard';
import SkeletonCard from '@/components/SkeletonCard';
import EmptyState from '@/components/EmptyState';
import SearchBar from '@/components/SearchBar';
import type { ReviewItem } from '@/lib/types';
import styles from './page.module.css';

export default function HomePage() {
  const [loading, setLoading] = useState(true);
  const [allReviews, setAllReviews] = useState<ReviewItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);

  // Fetch reviews from API
  useEffect(() => {
    setLoading(true);

    const params = new URLSearchParams();
    if (selectedCompanyId) params.set('companyId', selectedCompanyId);
    if (searchQuery) params.set('q', searchQuery);

    fetch(`/api/reviews?${params.toString()}`)
      .then((res) => res.json())
      .then((data: ReviewItem[]) => {
        setAllReviews(data);
        setLoading(false);
      })
      .catch(() => {
        setAllReviews([]);
        setLoading(false);
      });
  }, [searchQuery, selectedCompanyId]);

  return (
    <>
      {/* ===== HERO ===== */}
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <h1 className={styles.heroTitle}>全港最真實嘅<br />消費者評價平台</h1>
          <p className={styles.heroSub}>
            搵食、預約、消費前，睇咗先決定。過萬條來自真實用家嘅第一手評價。
          </p>

          <SearchBar
            mode="filter"
            size="large"
            placeholder="搜尋公司名稱、服務分類…"
            className={styles.heroSearch}
            onQueryChange={(q) => {
              setSearchQuery(q);
              setSelectedCompanyId(null);
            }}
            onSelectCompany={(id) => {
              setSelectedCompanyId(id);
            }}
          />

          <div className={styles.heroStats}>
            <span className={styles.stat}>
              <strong>{allReviews.length || '—'}</strong> 條評論
            </span>
            <span className={styles.statDivider} />
            <span className={styles.stat}>
              <strong>10</strong> 個分類
            </span>
            <span className={styles.statDivider} />
            <span className={styles.stat}>
              <strong>1.2K+</strong> 位用家
            </span>
          </div>
        </div>
      </section>

      {/* ===== RECENT REVIEWS ===== */}
      <section className={styles.reviews}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              {searchQuery
                ? `搜尋「${searchQuery}」嘅結果`
                : selectedCompanyId
                  ? '該商戶嘅評價'
                  : '近期熱門評價'}
            </h2>
            {!loading && allReviews.length > 0 && (
              <span className={styles.resultCount}>共 {allReviews.length} 篇</span>
            )}
          </div>

          {loading ? (
            <div className={styles.grid}>
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : allReviews.length > 0 ? (
            <div className={styles.grid}>
              {allReviews.map((review) => (
                <ReviewCard key={review.id} review={review} href={`/company/${review.companyId}`} />
              ))}
            </div>
          ) : (
            <EmptyState
              companyName={
                selectedCompanyId
                  ? undefined
                  : searchQuery || undefined
              }
              companyId={selectedCompanyId ?? undefined}
            />
          )}
        </div>
      </section>
    </>
  );
}
