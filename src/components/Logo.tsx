export default function Logo({ size = 96, large = false }: { size?: number; large?: boolean }) {
  const dim = large ? Math.max(size, 160) : size;
  return (
    <svg
      width={dim}
      height={dim}
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="評．香港 logo"
      style={{ flexShrink: 0 }}
    >
      {/* Outer ring — community / dialogue */}
      <circle cx="48" cy="48" r="44" stroke="currentColor" strokeWidth="2" opacity="0.15" fill="none" />
      {/* Shield — trust */}
      <rect x="16" y="20" width="64" height="58" rx="14" stroke="currentColor" strokeWidth="2.5" fill="none" opacity="0.35" />
      <rect x="20" y="24" width="56" height="50" rx="10" stroke="currentColor" strokeWidth="1.5" fill="none" opacity="0.15" />
      {/* Speech lines — review text */}
      <line x1="30" y1="36" x2="66" y2="36" stroke="var(--text-secondary)" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="30" y1="46" x2="56" y2="46" stroke="var(--text-secondary)" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="30" y1="56" x2="50" y2="56" stroke="var(--text-secondary)" strokeWidth="2.5" strokeLinecap="round" />
      {/* Star — rating */}
      <path
        d="M68 12 L70.5 19 L78 19 L72 23.5 L74 31 L68 26.5 L62 31 L64 23.5 L58 19 L65.5 19 Z"
        fill="var(--star)" stroke="var(--star)" strokeWidth="0.5"
      />
      {/* Dot — data point */}
      <circle cx="60" cy="62" r="4.5" fill="var(--primary)" />
      {/* Metric bars */}
      <rect x="68" y="52" width="8" height="18" rx="2" fill="var(--accent)" opacity="0.8" />
      <rect x="50" y="56" width="8" height="14" rx="2" fill="var(--primary)" opacity="0.5" />
    </svg>
  );
}
