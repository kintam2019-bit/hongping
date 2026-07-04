import { Suspense } from 'react';
import NewCompanyForm from './NewCompanyForm';

export default function NewCompanyPage() {
  return (
    <Suspense
      fallback={
        <div className="container" style={{ paddingTop: 'var(--space-8)' }}>
          <div
            style={{
              maxWidth: 640,
              margin: '0 auto',
              padding: 'var(--space-8)',
              background: 'var(--bg-card)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-secondary)',
            }}
          >
            <div
              style={{
                width: 180,
                height: 24,
                borderRadius: 6,
                background: 'var(--skeleton-base)',
                animation: 'skeleton-pulse 1.5s ease-in-out infinite',
              }}
            />
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} style={{ marginTop: 24 }}>
                <div
                  style={{
                    width: 120,
                    height: 16,
                    borderRadius: 4,
                    background: 'var(--skeleton-base)',
                    animation: 'skeleton-pulse 1.5s ease-in-out infinite',
                  }}
                />
                <div
                  style={{
                    width: '100%',
                    height: 44,
                    borderRadius: 8,
                    background: 'var(--skeleton-base)',
                    animation: 'skeleton-pulse 1.5s ease-in-out infinite',
                    marginTop: 8,
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      }
    >
      <NewCompanyForm />
    </Suspense>
  );
}
