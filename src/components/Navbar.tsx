'use client';

import { useRouter } from 'next/navigation';
import Logo from './Logo';
import SearchBar from './SearchBar';
import ThemeToggle from './ThemeToggle';
import styles from './Navbar.module.css';

export default function Navbar() {
  const router = useRouter();

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <a href="/" className={styles.brand}>
          <Logo size={40} />
          <div>
            <span className={styles.brandName}>評．香港</span>
            <span className={styles.brandSub}>Review Hong Kong</span>
          </div>
        </a>

        <SearchBar placeholder="搜尋公司、服務或分類…" />

        <div className={styles.actions}>
          <button className={styles.ctaBtn} onClick={() => router.push('/company/new')}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            撰寫評論
          </button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
