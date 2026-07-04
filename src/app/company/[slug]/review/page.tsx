'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import StarRating from '@/components/StarRating';
import type { CompanyDetail } from '@/lib/types';
import styles from './page.module.css';

/* ─────────────── Types ─────────────── */
type FormStep = 'form' | 'submitting' | 'success' | 'error';

interface FormData {
  rating: number;
  title: string;
  body: string;
  nickname: string;
  images: File[];
}

interface ImagePreview {
  id: string;
  url: string;
  file: File;
}

/* ─────────────── Component ─────────────── */
export default function ReviewFormPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const [company, setCompany] = useState<CompanyDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<FormStep>('form');

  const [form, setForm] = useState<FormData>({
    rating: 0,
    title: '',
    body: '',
    nickname: '',
    images: [],
  });

  const [touched, setTouched] = useState<Record<string, boolean>>({
    rating: false,
    title: false,
    body: false,
  });

  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previews, setPreviews] = useState<ImagePreview[]>([]);
  const formRef = useRef<HTMLDivElement>(null);

  // Load company
  useEffect(() => {
    fetch(`/api/companies/${slug}`)
      .then((res) => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then((data: CompanyDetail) => {
        setCompany(data);
        setLoading(false);
      })
      .catch(() => {
        setCompany(null);
        setLoading(false);
      });
  }, [slug]);

  useEffect(() => {
    document.title = company ? `評價 ${company.name} | 評．香港` : '新增評價 | 評．香港';
  }, [company]);

  useEffect(() => {
    return () => previews.forEach((p) => URL.revokeObjectURL(p.url));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Helpers ── */
  const updateField = useCallback(<K extends keyof FormData>(key: K, value: FormData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleBlur = useCallback((field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }, []);

  /* ── Validation ── */
  const errors = {
    rating: form.rating === 0 ? '請選擇星級評分' : '',
    title: !form.title.trim()
      ? '請輸入評論標題'
      : form.title.length > 50
        ? '標題不能超過 50 個字'
        : '',
    body: !form.body.trim()
      ? '請輸入評論內容'
      : form.body.trim().length < 10
        ? '評論內容需要至少 10 個字先夠詳細㗎'
        : '',
  };

  const isValid = form.rating > 0 && form.title.trim().length > 0 && form.body.trim().length >= 10;

  /* ── Image handlers ── */
  const addImages = useCallback((files: File[]) => {
    const valid = files
      .filter((f) => ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(f.type))
      .slice(0, 5 - (form.images.length + previews.length));

    if (valid.length === 0) return;

    const newPreviews: ImagePreview[] = valid.map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      url: URL.createObjectURL(file),
      file,
    }));

    setPreviews((prev) => [...prev, ...newPreviews]);
    setForm((prev) => ({ ...prev, images: [...prev.images, ...valid] }));
  }, [form.images.length, previews.length]);

  const removeImage = useCallback((id: string) => {
    setPreviews((prev) => {
      const match = prev.find((p) => p.id === id);
      if (match) URL.revokeObjectURL(match.url);
      return prev.filter((p) => p.id !== id);
    });
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => {
        const p = previews.find((p) => p.id === id);
        return p ? prev.images[i] !== p.file : true;
      }),
    }));
  }, [previews]);

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) addImages(Array.from(e.target.files));
      e.target.value = '';
    },
    [addImages],
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragOver(false);
      if (e.dataTransfer.files) addImages(Array.from(e.dataTransfer.files));
    },
    [addImages],
  );

  /* ── Submit ── */
  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!isValid) {
        setTouched({ rating: true, title: true, body: true });
        return;
      }
      setStep('submitting');

      // TODO: Submit to API when review creation endpoint is ready
      setTimeout(() => {
        setStep('success');
      }, 2000);
    },
    [isValid],
  );

  /* ── Loading state ── */
  if (loading) {
    return (
      <div className={styles.page}>
        <div className="container">
          <div className={styles.formCard}>
            <div className={styles.skelBlock}>
              <div className={styles.skelLine} style={{ width: 180, height: 24 }} />
              <div className={styles.skelLine} style={{ width: 280, height: 16, marginTop: 8 }} />
            </div>
            <div className={styles.skelBlock}>
              <div className={styles.skelLine} style={{ width: 100, height: 18 }} />
              <div className={styles.skelStars} />
            </div>
            <div className={styles.skelBlock}>
              <div className={styles.skelLine} style={{ width: 100, height: 18 }} />
              <div className={styles.skelLine} style={{ width: '100%', height: 44, marginTop: 8 }} />
              <div className={styles.skelLine} style={{ width: '100%', height: 120, marginTop: 8 }} />
            </div>
            <div className={styles.skelLine} style={{ width: 200, height: 48, marginTop: 16 }} />
          </div>
        </div>
      </div>
    );
  }

  if (!company) {
    return (
      <div className={styles.page}>
        <div className="container">
          <div className={styles.notFound}>
            <p>呢間公司未收錄喺我哋平台。</p>
            <Link href="/" className={styles.backLink}>← 返回首頁</Link>
          </div>
        </div>
      </div>
    );
  }

  /* ── Success state ── */
  if (step === 'success') {
    return (
      <div className={styles.page}>
        <div className="container">
          <div className={styles.successCard}>
            <div className={styles.successIcon}>
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                <circle cx="24" cy="24" r="22" stroke="var(--accent)" strokeWidth="3" fill="none" />
                <path d="M16 24 L22 30 L32 18" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
            </div>
            <h2 className={styles.successTitle}>唔該晒！你嘅評價已經成功提交 🎉</h2>
            <p className={styles.successSub}>
              你對 <strong>{company.name}</strong> 嘅評價將會喺審核後顯示。你嘅真實分享幫到成千上萬嘅消費者！
            </p>
            <div className={styles.successActions}>
              <Link href={`/company/${company.id}`} className={styles.successBtn}>
                返回 {company.name} 頁面
              </Link>
              <button
                className={styles.successGhost}
                onClick={() => {
                  setStep('form');
                  setForm({ rating: 0, title: '', body: '', nickname: '', images: [] });
                  setTouched({ rating: false, title: false, body: false });
                  setPreviews([]);
                }}
              >
                再寫另一篇
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ── Error state ── */
  if (step === 'error') {
    return (
      <div className={styles.page}>
        <div className="container">
          <div className={styles.successCard}>
            <div className={styles.successIcon}>
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                <circle cx="24" cy="24" r="22" stroke="var(--star)" strokeWidth="3" fill="none" />
                <line x1="18" y1="18" x2="30" y2="30" stroke="var(--star)" strokeWidth="3" strokeLinecap="round" />
                <line x1="30" y1="18" x2="18" y2="30" stroke="var(--star)" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </div>
            <h2 className={styles.successTitle}>提交時發生錯誤</h2>
            <p className={styles.successSub}>請檢查你嘅網絡連線，然後再試一次。</p>
            <div className={styles.successActions}>
              <button className={styles.successBtn} onClick={() => setStep('form')}>
                返回修改
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ── Render form ── */
  const remainingTitle = 50 - form.title.length;
  const bodyCount = form.body.length;

  return (
    <div className={styles.page} ref={formRef}>
      <div className="container">
        {/* Breadcrumb */}
        <nav className={styles.breadcrumb} aria-label="您嘅位置">
          <Link href="/" className={styles.breadcrumbLink}>首頁</Link>
          <span className={styles.breadcrumbSep}>/</span>
          <Link href={`/company/${company.id}`} className={styles.breadcrumbLink}>{company.name}</Link>
          <span className={styles.breadcrumbSep}>/</span>
          <span className={styles.breadcrumbCurrent}>撰寫評價</span>
        </nav>

        {/* Page heading */}
        <div className={styles.pageHeader}>
          <div className={styles.pageHeaderLogo}>
            {company.logoUrl ? (
              <img
                src={company.logoUrl}
                alt={`${company.name} logo`}
                style={{ width: 64, height: 64, borderRadius: 12, objectFit: 'cover' }}
              />
            ) : (
              <div className={styles.pageHeaderLogoImg}>
                <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="64" height="64" rx="12" fill="var(--primary-bg)" />
                  <text x="32" y="42" textAnchor="middle" fill="var(--primary)" fontSize="28" fontWeight="700" fontFamily="Inter, sans-serif">
                    {company.name.charAt(0)}
                  </text>
                </svg>
              </div>
            )}
          </div>
          <div>
            <h1 className={styles.pageTitle}>評價 {company.name}</h1>
            <p className={styles.pageSub}>你嘅真實經驗，係其他人嘅重要參考</p>
          </div>
        </div>

        {/* ───── Form Card ───── */}
        <form className={styles.formCard} onSubmit={handleSubmit} noValidate>
          {/* ===== Section 1: Rating ===== */}
          <fieldset className={styles.section}>
            <legend className={styles.sectionLegend}>
              <span className={styles.stepNum}>1</span>
              你嘅整體評分
            </legend>
            <p className={styles.sectionHint}>你對呢間公司整體滿唔滿意？</p>

            <div className={styles.starZone}>
              <StarRating
                rating={form.rating}
                size="lg"
                interactive
                onChange={(val) => {
                  updateField('rating', val);
                  setTouched((prev) => ({ ...prev, rating: true }));
                }}
              />
              <span className={styles.starLabel}>
                {form.rating > 0
                  ? ['', '差評 😞', '一般 😐', '唔錯 👍', '滿意 😊', '極力推薦 🎉'][form.rating]
                  : '點擊星星評分'}
              </span>
            </div>

            {touched.rating && errors.rating && (
              <p className={styles.fieldError}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
                {errors.rating}
              </p>
            )}
          </fieldset>

          {/* ===== Section 2: Content (simplified - rest same as before) ===== */}
          <fieldset className={styles.section}>
            <legend className={styles.sectionLegend}>
              <span className={styles.stepNum}>2</span>
              你嘅詳細評論
            </legend>
            <p className={styles.sectionHint}>分享你嘅真實體驗，越詳細越幫到人</p>

            {/* Title */}
            <div className={styles.fieldGroup}>
              <div className={styles.fieldLabelRow}>
                <label htmlFor="review-title" className={styles.fieldLabel}>
                  評論標題 <span className={styles.required}>*</span>
                </label>
                <span className={`${styles.charCount} ${remainingTitle <= 5 ? styles.charWarn : ''} ${remainingTitle <= 0 ? styles.charError : ''}`}>
                  {form.title.length}/50
                </span>
              </div>
              <input
                id="review-title"
                type="text"
                className={`${styles.textInput} ${touched.title && errors.title ? styles.inputError : ''}`}
                placeholder="用一句話總結你嘅經驗，例如：服務態度好好，但價格偏貴"
                maxLength={50}
                value={form.title}
                onChange={(e) => updateField('title', e.target.value)}
                onBlur={() => handleBlur('title')}
                autoComplete="off"
              />
              {touched.title && errors.title && (
                <p className={styles.fieldError}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
                  {errors.title}
                </p>
              )}
            </div>

            {/* Body */}
            <div className={styles.fieldGroup}>
              <div className={styles.fieldLabelRow}>
                <label htmlFor="review-body" className={styles.fieldLabel}>
                  詳細內容 <span className={styles.required}>*</span>
                </label>
                <span className={styles.charCount}>{bodyCount} 字</span>
              </div>
              <textarea
                id="review-body"
                className={`${styles.textArea} ${touched.body && errors.body ? styles.inputError : ''}`}
                placeholder="呢間公司服務態度如何？價格合理嗎？質量同效率又點樣？分享你嘅親身經歷，等其他人可以做更好嘅決定。"
                rows={6}
                value={form.body}
                onChange={(e) => updateField('body', e.target.value)}
                onBlur={() => handleBlur('body')}
              />
              {touched.body && errors.body && (
                <p className={styles.fieldError}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
                  {errors.body}
                </p>
              )}
            </div>

            {/* Nickname */}
            <div className={styles.fieldGroup}>
              <div className={styles.fieldLabelRow}>
                <label htmlFor="review-nickname" className={styles.fieldLabel}>顯示名稱</label>
                <span className={styles.fieldOptional}>可選</span>
              </div>
              <input
                id="review-nickname"
                type="text"
                className={styles.textInput}
                placeholder="留空會以「匿名用戶」顯示"
                maxLength={20}
                value={form.nickname}
                onChange={(e) => updateField('nickname', e.target.value)}
                autoComplete="off"
              />
            </div>
          </fieldset>

          {/* ===== Section 3: Images ===== */}
          <fieldset className={styles.section}>
            <legend className={styles.sectionLegend}>
              <span className={styles.stepNum}>3</span>
              圖片上傳 <span className={styles.fieldOptional}>（可選）</span>
            </legend>
            <p className={styles.sectionHint}>上傳相關圖片可以令你嘅評價更可信</p>

            <div
              className={`${styles.dropZone} ${dragOver ? styles.dropActive : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click(); }}
              aria-label="點擊或拖曳上傳圖片"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                multiple
                className={styles.fileInput}
                onChange={handleFileInput}
                aria-hidden="true"
              />
              {previews.length > 0 ? (
                <div className={styles.previewGrid}>
                  {previews.map((p) => (
                    <div key={p.id} className={styles.previewItem}>
                      <img src={p.url} alt="" className={styles.previewImg} />
                      <button
                        type="button"
                        className={styles.previewRemove}
                        onClick={(e) => { e.stopPropagation(); removeImage(p.id); }}
                        aria-label="移除圖片"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                      </button>
                    </div>
                  ))}
                  {previews.length < 5 && (
                    <div className={styles.addMoreBtn} onClick={() => fileInputRef.current?.click()}>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                    </div>
                  )}
                </div>
              ) : (
                <div className={styles.dropContent}>
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={styles.dropIcon}>
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                  </svg>
                  <p className={styles.dropText}><strong>點擊上傳</strong> 或將圖片拖曳到這裡</p>
                  <p className={styles.dropHint}>支援 JPG、PNG、WebP、GIF · 最多 5 張</p>
                </div>
              )}
            </div>
          </fieldset>

          {/* ===== Submit ===== */}
          <div className={styles.submitRow}>
            <Link href={`/company/${company.id}`} className={styles.cancelLink}>← 取消</Link>
            <button
              type="submit"
              className={styles.submitBtn}
              disabled={!isValid || step === 'submitting'}
            >
              {step === 'submitting' ? (
                <>
                  <span className={styles.spinner} aria-hidden="true" />
                  發佈中…
                </>
              ) : (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 2L11 13" /><path d="M22 2L15 22L11 13L2 9L22 2Z" />
                  </svg>
                  發佈我的真實評價
                </>
              )}
            </button>
          </div>

          <p className={styles.formNote}>
            你嘅評價會經過審核，確保內容真實同公平。所有個人資料會受到保護。
          </p>
        </form>
      </div>
    </div>
  );
}
