import Link from 'next/link';
import styles from './EmptyState.module.css';

interface Props {
  companyName?: string;
  companyId?: string;
}

export default function EmptyState({ companyName, companyId }: Props) {
  return (
    <div className={styles.wrapper}>
      {/* SVG illustration — sighing character */}
      <svg
        width="160"
        height="140"
        viewBox="0 0 160 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={styles.illustration}
        aria-hidden="true"
      >
        {/* Head */}
        <circle cx="80" cy="38" r="24" stroke="var(--text-tertiary)" strokeWidth="2.5" fill="none" />
        {/* Eyes */}
        <line x1="70" y1="34" x2="75" y2="38" stroke="var(--text-tertiary)" strokeWidth="2" strokeLinecap="round" />
        <line x1="75" y1="34" x2="70" y2="38" stroke="var(--text-tertiary)" strokeWidth="2" strokeLinecap="round" />
        <line x1="85" y1="34" x2="90" y2="38" stroke="var(--text-tertiary)" strokeWidth="2" strokeLinecap="round" />
        <line x1="90" y1="34" x2="85" y2="38" stroke="var(--text-tertiary)" strokeWidth="2" strokeLinecap="round" />
        {/* Sad mouth */}
        <path d="M72 46 C76 42, 84 42, 88 46" stroke="var(--text-tertiary)" strokeWidth="2" strokeLinecap="round" fill="none" />
        {/* Blush marks */}
        <circle cx="64" cy="44" r="4" fill="var(--primary-bg)" opacity="0.5" />
        <circle cx="96" cy="44" r="4" fill="var(--primary-bg)" opacity="0.5" />
        {/* Body */}
        <rect x="62" y="64" width="36" height="36" rx="10" stroke="var(--text-tertiary)" strokeWidth="2.5" fill="none" />
        {/* Arms — reaching down */}
        <line x1="62" y1="74" x2="48" y2="88" stroke="var(--text-tertiary)" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="98" y1="74" x2="112" y2="88" stroke="var(--text-tertiary)" strokeWidth="2.5" strokeLinecap="round" />
        {/* Sigh breath */}
        <path d="M106 72 Q114 76, 118 82" stroke="var(--star)" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.6" />
        <path d="M118 82 Q122 88, 126 94" stroke="var(--star)" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.3" />
        {/* Question mark bubble */}
        <circle cx="128" cy="28" r="14" stroke="var(--border-primary)" strokeWidth="2" fill="var(--bg-card)" />
        <text x="128" y="33" textAnchor="middle" fill="var(--text-tertiary)" fontSize="18" fontWeight="600" fontFamily="Inter, sans-serif">?</text>
        <path d="M118 38 L112 46" stroke="var(--border-primary)" strokeWidth="2" strokeLinecap="round" fill="none" />
        {/* Ground line */}
        <line x1="40" y1="110" x2="120" y2="110" stroke="var(--border-secondary)" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="4 4" />
      </svg>

      <div className={styles.textBlock}>
        {companyName ? (
          <>
            <p className={styles.title}>「{companyName}」目前未有評價</p>
            <p className={styles.subtitle}>做第一個分享經驗嘅人，幫更多人做更好嘅決定！</p>
          </>
        ) : (
          <>
            <p className={styles.title}>目前這間公司還沒有任何評價</p>
            <p className={styles.subtitle}>你的真實分享，可以幫助成千上萬嘅消費者</p>
          </>
        )}
      </div>

      {companyId ? (
        <Link href={`/company/${companyId}/review`} className={styles.ctaBtn}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          成為第一位留下評價的人！
        </Link>
      ) : (
        <Link
          href={`/company/new${companyName ? `?name=${encodeURIComponent(companyName)}` : ''}`}
          className={styles.ctaBtn}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          建立新商戶
        </Link>
      )}
    </div>
  );
}
