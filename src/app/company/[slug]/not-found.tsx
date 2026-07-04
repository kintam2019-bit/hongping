import Link from 'next/link';
import styles from './page.module.css';

export default function CompanyNotFound() {
  return (
    <div className={styles.page}>
      <div className="container">
        <div className={styles.notFound}>
          <svg
            width="120"
            height="120"
            viewBox="0 0 120 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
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
