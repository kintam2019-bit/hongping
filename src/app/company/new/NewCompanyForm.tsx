'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useDebounce } from '@/hooks/useDebounce';
import { slugify } from '@/lib/slugify';
import styles from './NewCompanyForm.module.css';

/* ── Types ── */
interface Prediction {
  placeId: string;
  description: string;
  mainText: string;
  secondaryText: string;
}

interface PlaceDetails {
  name: string;
  address: string;
  website: string;
  phone: string;
  region: string;
  photoRefs: string[];
}

/* ── Data ── */
const CATEGORIES = [
  '餐飲美食', '金融理財', '生活服務', '科技軟體',
  '保險醫療', '零售購物', '交通運輸', '教育培訓',
  '娛樂休閒', '地產物業',
];

interface FormData {
  name: string;
  category: string;
  description: string;
  address: string;
  phone: string;
  website: string;
  about: string;
}

/* ── File → base64 ── */
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/* ── Component ── */
export default function NewCompanyForm() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [form, setForm] = useState<FormData>({
    name: '', category: '', description: '', address: '', phone: '', website: '', about: '',
  });
  const [touched, setTouched] = useState<Record<string, boolean>>({
    name: false, category: false, website: false,
  });
  const [step, setStep] = useState<'form' | 'submitting' | 'success'>('form');
  const [serverError, setServerError] = useState('');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  /* ── Google Places state ── */
  const [autoQuery, setAutoQuery] = useState('');
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [showPredictions, setShowPredictions] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const [googlePhotoRef, setGooglePhotoRef] = useState<string | null>(null);
  const [googlePhotoUrl, setGooglePhotoUrl] = useState<string | null>(null); // full URL for server download
  const autoRef = useRef<HTMLDivElement>(null);
  const debouncedAutoQuery = useDebounce(autoQuery, 350);

  // Auto-fill from URL
  useEffect(() => {
    const nameParam = searchParams.get('name');
    if (nameParam) {
      setForm((prev) => ({ ...prev, name: nameParam }));
    }
  }, [searchParams]);

  // Cleanup object URL
  useEffect(() => {
    return () => { if (logoPreview && !googlePhotoRef) URL.revokeObjectURL(logoPreview); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Click outside → close dropdown
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (autoRef.current && !autoRef.current.contains(e.target as Node)) {
        setShowPredictions(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  /* ── Autocomplete search ── */
  useEffect(() => {
    if (!debouncedAutoQuery.trim()) {
      setPredictions([]);
      return;
    }
    const controller = new AbortController();
    fetch(`/api/places?q=${encodeURIComponent(debouncedAutoQuery.trim())}`, {
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((data) => {
        setPredictions(data.predictions ?? []);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [debouncedAutoQuery]);

  /* ── Fetch place details ── */
  const fetchPlaceDetails = useCallback(async (placeId: string, mainText: string) => {
    setIsFetching(true);
    setFetchError('');
    setShowPredictions(false);
    setAutoQuery(mainText);

    try {
      const res = await fetch(`/api/places?place_id=${placeId}`);
      const data: PlaceDetails & { error?: boolean; message?: string } = await res.json();

      if (data.error) {
        setFetchError(data.message ?? '無法取得詳細資料');
        setIsFetching(false);
        return;
      }

      setForm((prev) => ({
        ...prev,
        name: data.name || prev.name,
        address: data.address || prev.address,
        website: data.website || prev.website,
        phone: data.phone || prev.phone,
      }));

      // Handle photo — store the Google photo URL for server-side download
      if (data.photoRefs?.length > 0) {
        if (logoPreview && !googlePhotoRef) URL.revokeObjectURL(logoPreview);
        setLogoFile(null);
        setGooglePhotoRef(data.photoRefs[0]);
        setGooglePhotoUrl(`/api/places/photo?ref=${data.photoRefs[0]}`);
        setLogoPreview(`/api/places/photo?ref=${data.photoRefs[0]}`);
      }

      const missing = [];
      if (!data.website) missing.push('官方網站');
      if (!data.phone) missing.push('電話');
      if (!data.photoRefs?.length) missing.push('商戶照片');
      if (missing.length > 0) {
        setFetchError(`部分資訊無法自動取得，請手動補齊（${missing.join('、')}）`);
      }
    } catch {
      setFetchError('載入資料時發生錯誤，請稍後再試');
    } finally {
      setIsFetching(false);
    }
  }, [logoPreview, googlePhotoRef]);

  /* ── Direct auto-fill trigger ── */
  const handleAutoFill = useCallback(() => {
    if (predictions.length > 0) {
      const first = predictions[0];
      fetchPlaceDetails(first.placeId, first.mainText);
    } else if (autoQuery.trim().length >= 2) {
      fetch(`/api/places?q=${encodeURIComponent(autoQuery.trim())}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.predictions?.length > 0) {
            fetchPlaceDetails(data.predictions[0].placeId, data.predictions[0].mainText);
          } else {
            setFetchError('Google 找不到該商戶，請手動輸入資料');
          }
        })
        .catch(() => setFetchError('搜尋失敗，請稍後再試'));
    }
  }, [predictions, autoQuery, fetchPlaceDetails]);

  /* ── Helpers ── */
  const updateField = useCallback(<K extends keyof FormData>(key: K, value: FormData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleBlur = useCallback((field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }, []);

  /* ── Validation ── */
  const urlPattern = /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w\-./?%&=]*)?$/i;

  const errors = {
    name: !form.name.trim() ? '請輸入商戶名稱' : '',
    category: !form.category ? '請選擇產業分類' : '',
    website: form.website.trim() && !urlPattern.test(form.website.trim())
      ? '請輸入有效嘅網址，例如 https://example.com' : '',
  };

  const isValid = form.name.trim().length > 0 && form.category.length > 0 && !errors.website;

  const handleWebsiteBlur = useCallback(() => {
    handleBlur('website');
    const val = form.website.trim();
    if (val && !/^https?:\/\//i.test(val) && urlPattern.test(val)) {
      updateField('website', `https://${val}`);
    }
  }, [form.website, handleBlur, updateField, urlPattern]);

  /* ── Logo upload ── */
  const handleLogoFile = useCallback((file: File | null) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return;
    if (file.size > 5 * 1024 * 1024) return;
    if (logoPreview && !googlePhotoRef) URL.revokeObjectURL(logoPreview);
    setGooglePhotoRef(null);
    setGooglePhotoUrl(null);
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  }, [logoPreview, googlePhotoRef]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
    if (e.dataTransfer.files.length > 0) handleLogoFile(e.dataTransfer.files[0]);
  }, [handleLogoFile]);

  const removeLogo = useCallback(() => {
    if (logoPreview && !googlePhotoRef) URL.revokeObjectURL(logoPreview);
    setLogoFile(null);
    setLogoPreview(null);
    setGooglePhotoRef(null);
    setGooglePhotoUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [logoPreview, googlePhotoRef]);

  /* ── Submit to API ── */
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');

    if (!isValid) {
      setTouched({ name: true, category: true, website: true });
      return;
    }
    setStep('submitting');

    try {
      const payload: any = {
        name: form.name.trim(),
        category: form.category,
        description: form.description.trim() || undefined,
        address: form.address.trim() || undefined,
        phone: form.phone.trim() || undefined,
        website: form.website.trim() || undefined,
        about: form.about.trim() || undefined,
      };

      // Logo: local file → base64, Google photo → URL for server download
      if (logoFile) {
        payload.logoBase64 = await fileToBase64(logoFile);
      } else if (googlePhotoRef && googlePhotoUrl) {
        // Pass the absolute URL for the server to download
        payload.logoUrl = googlePhotoUrl;
      }

      const res = await fetch('/api/companies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setServerError(data.error || '建立失敗，請稍後再試');
        setStep('form');
        return;
      }

      // Store the returned slug for navigation
      (window as any).__newCompanySlug = data.slug;
      setStep('success');
    } catch {
      setServerError('網絡錯誤，請檢查連線後再試');
      setStep('form');
    }
  }, [isValid, form, logoFile, googlePhotoRef, googlePhotoUrl]);

  /* ── Slug preview ── */
  const slugPreview = slugify(form.name) || 'company';

  /* ── States ── */

  // Submitting
  if (step === 'submitting') {
    return (
      <div className={styles.page}>
        <div className="container">
          <div className={styles.formCard} style={{ textAlign: 'center', padding: 'var(--space-8)' }}>
            <span className={styles.submitSpinner} style={{ width: 40, height: 40 }} />
            <p style={{ marginTop: 'var(--space-4)', color: 'var(--text-secondary)' }}>建立商戶中…</p>
          </div>
        </div>
      </div>
    );
  }

  // Success
  if (step === 'success') {
    const slug = (window as any).__newCompanySlug || slugPreview;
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
            <h2 className={styles.successTitle}>🎉 你嘅商戶已經成功建立！</h2>
            <p className={styles.successSub}>
              <strong>{form.name}</strong> 已加入評．香港平台，馬上成為第一位評價嘅人！
            </p>
            <div className={styles.successActions}>
              <Link href={`/company/${slug}`} className={styles.successBtn}>查看商戶頁面</Link>
              <Link href={`/company/${slug}/review`} className={styles.successGhost}>寫第一篇評價</Link>
              <Link href="/" className={styles.successGhost}>返回首頁</Link>
              <button className={styles.successGhost} onClick={() => {
                setStep('form');
                setForm({ name: '', category: '', description: '', address: '', phone: '', website: '', about: '' });
                setTouched({ name: false, category: false, website: false });
                setLogoFile(null);
                if (logoPreview) URL.revokeObjectURL(logoPreview);
                setLogoPreview(null);
                setAutoQuery('');
                setPredictions([]);
                setGooglePhotoRef(null);
                setGooglePhotoUrl(null);
                setFetchError('');
                setServerError('');
              }}>再建立一個</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Form ──
  return (
    <div className={styles.page}>
      <div className="container">
        {/* Breadcrumb */}
        <nav className={styles.breadcrumb} aria-label="您嘅位置">
          <Link href="/" className={styles.breadcrumbLink}>首頁</Link>
          <span className={styles.breadcrumbSep}>/</span>
          <span className={styles.breadcrumbCurrent}>建立新商戶</span>
        </nav>

        <div className={styles.pageHeading}>
          <h1 className={styles.pageTitle}>建立新商戶</h1>
          <p className={styles.pageSub}>將你嘅愛店或常用服務加入平台，邀請更多人分享評價</p>
        </div>

        {/* ════ Google Places Autofill ════ */}
        <div className={styles.autoCard} ref={autoRef}>
          <div className={styles.autoHeader}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />
            </svg>
            <span>搜尋 Google 自動填入商戶資料</span>
          </div>

          <div className={styles.autoRow}>
            <div className={styles.autoInputWrap}>
              <input
                type="text"
                className={styles.autoInput}
                placeholder="輸入商戶名稱，例如：麥當勞、Starbucks…"
                value={autoQuery}
                onChange={(e) => {
                  setAutoQuery(e.target.value);
                  setShowPredictions(true);
                  setFetchError('');
                }}
                onFocus={() => { if (predictions.length > 0) setShowPredictions(true); }}
                autoComplete="off"
                aria-label="搜尋商戶自動填入"
              />
              {showPredictions && predictions.length > 0 && (
                <ul className={styles.autoDropdown} role="listbox" aria-label="商戶建議">
                  {predictions.map((p) => (
                    <li key={p.placeId} className={styles.autoItem} role="option" aria-selected={false}
                      onMouseDown={(e) => { e.preventDefault(); fetchPlaceDetails(p.placeId, p.mainText); }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.autoItemIcon}>
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
                      </svg>
                      <div>
                        <div className={styles.autoItemMain}>{p.mainText}</div>
                        <div className={styles.autoItemSub}>{p.secondaryText}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {showPredictions && debouncedAutoQuery.trim().length >= 2 && predictions.length === 0 && (
                <div className={styles.autoEmpty}>找不到匹配嘅商戶</div>
              )}
            </div>
            <button type="button" className={styles.autoBtn} onClick={handleAutoFill}
              disabled={autoQuery.trim().length < 2 || isFetching} aria-label="自動帶入資訊">
              ⚡️ 自動帶入資訊
            </button>
          </div>
          {fetchError && (
            <p className={styles.autoHint}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
              {fetchError}
            </p>
          )}
        </div>

        {/* Info Banner */}
        <div className={styles.infoBanner}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>
            <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
          <span>建立前請確認該商戶是否已存在於平台上，以避免重複建立。
            <Link href="/" className={styles.infoBannerLink}>搜尋現有商戶 →</Link>
          </span>
        </div>

        {/* Server error */}
        {serverError && (
          <div className={styles.errorBanner}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
            </svg>
            {serverError}
          </div>
        )}

        {/* ───── Form ───── */}
        <form className={styles.formCard} onSubmit={handleSubmit} noValidate>
          {isFetching && (
            <div className={styles.formOverlay}>
              <div className={styles.overlayContent}>
                <span className={styles.submitSpinner} style={{ width: 36, height: 36 }} />
                <p>載入商戶資料中…</p>
              </div>
            </div>
          )}

          {/* Section 1: Basic Info */}
          <fieldset className={styles.section}>
            <legend className={styles.sectionLegend}><span className={styles.stepNum}>1</span>基本資訊</legend>

            <div className={styles.fieldGroup}>
              <div className={styles.fieldLabelRow}>
                <label htmlFor="company-name" className={styles.fieldLabel}>商戶/公司名稱 <span className={styles.required}>*</span></label>
              </div>
              <input id="company-name" type="text"
                className={`${styles.textInput} ${touched.name && errors.name ? styles.inputError : ''}`}
                placeholder="例如：ABC 茶餐廳、某某裝修公司"
                value={form.name} onChange={(e) => updateField('name', e.target.value)}
                onBlur={() => handleBlur('name')} autoComplete="off" />
              {form.name.trim() && (
                <p style={{ marginTop: 4, fontSize: 12, color: 'var(--text-tertiary)' }}>
                  URL: /company/<strong>{slugPreview}</strong>
                </p>
              )}
              {touched.name && errors.name && (
                <p className={styles.fieldError}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
                  {errors.name}
                </p>
              )}
            </div>

            <div className={styles.fieldGroup}>
              <div className={styles.fieldLabelRow}>
                <label htmlFor="company-category" className={styles.fieldLabel}>產業分類 <span className={styles.required}>*</span></label>
              </div>
              <select id="company-category"
                className={`${styles.select} ${touched.category && errors.category ? styles.inputError : ''}`}
                value={form.category} onChange={(e) => updateField('category', e.target.value)}
                onBlur={() => handleBlur('category')}>
                <option value="">請選擇分類</option>
                {CATEGORIES.map((cat) => (<option key={cat} value={cat}>{cat}</option>))}
              </select>
              {touched.category && errors.category && (
                <p className={styles.fieldError}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
                  {errors.category}
                </p>
              )}
            </div>

            <div className={styles.fieldGroup}>
              <div className={styles.fieldLabelRow}>
                <label htmlFor="company-description" className={styles.fieldLabel}>簡短描述</label>
                <span className={styles.fieldOptional}>可選</span>
              </div>
              <textarea id="company-description" className={styles.textArea}
                placeholder="用一句話介紹呢間商戶，例如：香港主要嘅電訊服務供應商之一，提供光纖寬頻及流動通訊服務。"
                rows={3} value={form.description}
                onChange={(e) => updateField('description', e.target.value)} autoComplete="off" />
            </div>
          </fieldset>

          {/* Section 2: Contact Info */}
          <fieldset className={styles.section}>
            <legend className={styles.sectionLegend}><span className={styles.stepNum}>2</span>聯絡資料</legend>

            <div className={styles.fieldGroup}>
              <div className={styles.fieldLabelRow}>
                <label htmlFor="company-address" className={styles.fieldLabel}>地址</label>
                <span className={styles.fieldOptional}>可選</span>
              </div>
              <input id="company-address" type="text" className={styles.textInput}
                placeholder="例如：香港灣仔皇后大道東 1 號"
                value={form.address} onChange={(e) => updateField('address', e.target.value)} autoComplete="off" />
            </div>

            <div className={styles.fieldGroup}>
              <div className={styles.fieldLabelRow}>
                <label htmlFor="company-phone" className={styles.fieldLabel}>電話</label>
                <span className={styles.fieldOptional}>可選</span>
              </div>
              <input id="company-phone" type="tel" className={styles.textInput}
                placeholder="例如：2525 2525"
                value={form.phone} onChange={(e) => updateField('phone', e.target.value)} autoComplete="off" />
            </div>

            <div className={styles.fieldGroup}>
              <div className={styles.fieldLabelRow}>
                <label htmlFor="company-website" className={styles.fieldLabel}>官方網站</label>
                <span className={styles.fieldOptional}>可選</span>
              </div>
              <input id="company-website" type="text"
                className={`${styles.textInput} ${touched.website && errors.website ? styles.inputError : ''}`}
                placeholder="https://example.com"
                value={form.website} onChange={(e) => updateField('website', e.target.value)}
                onBlur={handleWebsiteBlur} autoComplete="off" />
              {touched.website && errors.website && (
                <p className={styles.fieldError}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
                  {errors.website}
                </p>
              )}
            </div>
          </fieldset>

          {/* Section 3: About */}
          <fieldset className={styles.section}>
            <legend className={styles.sectionLegend}><span className={styles.stepNum}>3</span>關於商戶</legend>
            <p className={styles.fieldHint}>介紹商戶嘅背景、服務特色等資訊（可選）</p>
            <div className={styles.fieldGroup}>
              <div className={styles.fieldLabelRow}>
                <label htmlFor="company-about" className={styles.fieldLabel}>詳細介紹</label>
                <span className={styles.fieldOptional}>可選</span>
              </div>
              <textarea id="company-about" className={styles.textArea}
                placeholder={"介紹商戶嘅歷史、服務範圍、特色等，越詳細越幫到消費者了解。\n\n例如：\n- 成立年份同背景\n- 主要服務或產品\n- 市場定位同特色\n- 客戶群體"}
                rows={8} value={form.about}
                onChange={(e) => updateField('about', e.target.value)} autoComplete="off" />
            </div>
          </fieldset>

          {/* Section 4: Visual */}
          <fieldset className={styles.section}>
            <legend className={styles.sectionLegend}><span className={styles.stepNum}>4</span>視覺素材</legend>
            <div className={styles.fieldGroup}>
              <div className={styles.fieldLabelRow}>
                <span className={styles.fieldLabel}>商戶 Logo 或實景照片</span>
                <span className={styles.fieldOptional}>可選</span>
              </div>
              <p className={styles.fieldHint}>使用 Google 自動填入時會自動取得商戶照片，或手動上傳</p>
              {logoPreview ? (
                <div className={styles.logoPreviewWrap}>
                  <img src={logoPreview} alt="Logo preview" className={styles.logoPreviewImg}
                    style={googlePhotoRef ? { objectFit: 'cover' } : undefined} />
                  <div>
                    <button type="button" className={styles.logoRemoveBtn} onClick={removeLogo} aria-label="移除圖片">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                        <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                      </svg>移除
                    </button>
                    {googlePhotoRef && <p className={styles.logoHint}>來自 Google Maps（將自動轉存至雲端）</p>}
                  </div>
                </div>
              ) : (
                <div className={`${styles.dropZone} ${dragOver ? styles.dropActive : ''}`}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)} onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  role="button" tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click(); }}
                  aria-label="上傳商戶圖片">
                  <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp"
                    className={styles.fileInput}
                    onChange={(e) => { if (e.target.files?.[0]) handleLogoFile(e.target.files[0]); e.target.value = ''; }}
                    aria-hidden="true" />
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={styles.dropIcon}>
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" />
                  </svg>
                  <p className={styles.dropText}><strong>點擊上傳</strong> 或將圖片拖曳到這裡</p>
                  <p className={styles.dropHint}>支援 JPG、PNG、WebP · 最大 5MB</p>
                </div>
              )}
            </div>
          </fieldset>

          {/* Submit */}
          <div className={styles.submitRow}>
            <Link href="/" className={styles.cancelLink}>← 取消</Link>
            <button type="submit" className={styles.submitBtn} disabled={!isValid}>
              建立商戶 →
            </button>
          </div>
          <p className={styles.formNote}>提交後即表示你同意我哋嘅服務條款。商戶資料需要經過審核。</p>
        </form>
      </div>
    </div>
  );
}
