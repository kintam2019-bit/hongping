'use client';

import Link from 'next/link';
import styles from './page.module.css';

export default function CompanyError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className={styles.page}>
      <div className="container">
        <div className={styles.notFound}>
          <svg
            width="100"
            height="100"
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <circle cx="50" cy="38" r="20" stroke="var(--text-tertiary)" strokeWidth="2.5" fill="none" />
            <line x1="42" y1="34" x2="47" y2="38" stroke="var(--text-tertiary)" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="47" y1="34" x2="42" y2="38" stroke="var(--text-tertiary)" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="53" y1="34" x2="58" y2="38" stroke="var(--text-tertiary)" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="58" y1="34" x2="53" y2="38" stroke="var(--text-tertiary)" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M44 46 C48 43, 52 43, 56 46" stroke="var(--text-tertiary)" strokeWidth="2" strokeLinecap="round" />
            <rect x="36" y="60" width="28" height="28" rx="8" stroke="var(--text-tertiary)" strokeWidth="2.5" fill="none" />
            <line x1="28" y1="20" x2="72" y2="80" stroke="var(--star)" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
            <line x1="72" y1="20" x2="28" y2="80" stroke="var(--star)" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
          </svg>
          <h1 className={styles.notFoundTitle}>載入錯誤</h1>
          <p className={styles.notFoundSub}>
            載入公司資料時發生問題。請稍後再試。
            {error.message && (
              <>
                <br />
                <code style={{ fontSize: '0.8em', opacity: 0.6 }}>{error.message}</code>
              </>
            )}
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
            <button onClick={reset} className={styles.backBtn}>
              重新載入
            </button>
            <Link href="/" className={styles.backBtn} style={{ background: 'var(--bg-card)', color: 'var(--text-primary)', border: '1px solid var(--border-primary)' }}>
              返回首頁
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
