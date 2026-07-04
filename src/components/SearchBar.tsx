'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useDebounce } from '@/hooks/useDebounce';
import type { SearchResult } from '@/lib/types';
import styles from './SearchBar.module.css';

interface Props {
  placeholder?: string;
  className?: string;
  /** 'navigate' (default): select → router.push. 'filter': select → onSelectCompany callback */
  mode?: 'navigate' | 'filter';
  /** 'default' (navbar size) | 'large' (hero size, larger input + font) */
  size?: 'default' | 'large';
  /** Called when the debounced query changes (filter mode only) */
  onQueryChange?: (query: string) => void;
  /** Called when a company is selected from dropdown (filter mode only) */
  onSelectCompany?: (companyId: string, companyName: string) => void;
}

export default function SearchBar({
  placeholder = '搜尋公司、服務或分類…',
  className,
  mode = 'navigate',
  size = 'default',
  onQueryChange,
  onSelectCompany,
}: Props) {
  const router = useRouter();

  // ── State ──
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isSearching, setIsSearching] = useState(false);

  const debouncedQuery = useDebounce(query, 300);

  const inputRef = useRef<HTMLInputElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Stable refs for callbacks so effects don't re-run
  const onQueryChangeRef = useRef(onQueryChange);
  onQueryChangeRef.current = onQueryChange;

  const showCreateNew = mode === 'navigate' && query.trim().length > 0;
  const totalItems = results.length + (showCreateNew ? 1 : 0);

  // ── Search effect (debounced) ──
  useEffect(() => {
    // Notify parent in filter mode
    if (mode === 'filter') {
      onQueryChangeRef.current?.(debouncedQuery);
    }

    if (!debouncedQuery.trim()) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);

    let cancelled = false;
    fetch(`/api/search?q=${encodeURIComponent(debouncedQuery)}`)
      .then((res) => res.json())
      .then((data: SearchResult[]) => {
        if (!cancelled) {
          setResults(data);
          setIsSearching(false);
          setActiveIndex(-1);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setResults([]);
          setIsSearching(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, mode]);

  // ── Click outside ──
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // ── Scroll active item into view ──
  useEffect(() => {
    if (activeIndex < 0 || !listRef.current) return;
    const items = listRef.current.querySelectorAll<HTMLElement>(
      `.${styles.resultItem}, .${styles.createItem}`,
    );
    if (items[activeIndex]) {
      items[activeIndex].scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex]);

  // ── Highlight match ──
  const highlight = useCallback(
    (text: string) => {
      const q = query.trim();
      if (!q) return text;
      const idx = text.toLowerCase().indexOf(q.toLowerCase());
      if (idx === -1) return text;
      return (
        <>
          {text.slice(0, idx)}
          <mark className={styles.highlight}>{text.slice(idx, idx + q.length)}</mark>
          {text.slice(idx + q.length)}
        </>
      );
    },
    [query],
  );

  // ── Select / navigate ──
  const handleSelect = useCallback(
    (id: string, name: string) => {
      setIsOpen(false);
      setResults([]);
      setActiveIndex(-1);
      inputRef.current?.blur();

      if (mode === 'navigate') {
        setQuery('');
        router.push(`/company/${id}`);
      } else {
        // filter mode: keep the company name visible in the input
        setQuery(name);
        onSelectCompany?.(id, name);
      }
    },
    [mode, router, onSelectCompany],
  );

  const createNew = useCallback(() => {
    const q = query.trim();
    setIsOpen(false);
    setQuery('');
    setResults([]);
    setActiveIndex(-1);
    inputRef.current?.blur();
    router.push(`/company/new?name=${encodeURIComponent(q)}`);
  }, [query, router]);

  // ── Keyboard handler ──
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!isOpen) return;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setActiveIndex((prev) => (prev < totalItems - 1 ? prev + 1 : prev));
          break;

        case 'ArrowUp':
          e.preventDefault();
          setActiveIndex((prev) => (prev > 0 ? prev - 1 : -1));
          break;

        case 'Enter': {
          e.preventDefault();
          if (activeIndex >= 0 && activeIndex < results.length) {
            handleSelect(results[activeIndex].id, results[activeIndex].name);
          } else if (activeIndex === results.length && showCreateNew) {
            createNew();
          }
          break;
        }

        case 'Escape':
          e.preventDefault();
          setIsOpen(false);
          inputRef.current?.blur();
          break;

        case 'Tab':
          setIsOpen(false);
          break;
      }
    },
    [isOpen, activeIndex, results, totalItems, showCreateNew, handleSelect, createNew],
  );

  // ── Input change ──
  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    setIsOpen(val.length > 0);
    setActiveIndex(-1);
  }, []);

  // ── Focus ──
  const handleFocus = useCallback(() => {
    if (query.trim()) setIsOpen(true);
  }, [query]);

  // ── Render ──
  return (
    <div
      className={`${styles.wrapper} ${size === 'large' ? styles.wrapperLarge : ''} ${className ?? ''}`}
      ref={wrapperRef}
      role="combobox"
      aria-expanded={isOpen}
      aria-haspopup="listbox"
      aria-owns="search-results-list"
    >
      {/* ── Input ── */}
      <div className={styles.inputWrapper}>
        <svg
          className={styles.inputIcon}
          width={size === 'large' ? 20 : 16}
          height={size === 'large' ? 20 : 16}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>

        <input
          ref={inputRef}
          type="search"
          className={`${styles.input} ${size === 'large' ? styles.inputLarge : ''}`}
          placeholder={placeholder}
          value={query}
          onChange={handleChange}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          aria-label="搜尋公司或服務"
          aria-autocomplete="list"
          aria-controls="search-results-list"
          aria-activedescendant={
            activeIndex >= 0 ? `search-item-${activeIndex}` : undefined
          }
        />

        {query && (
          <button
            type="button"
            className={`${styles.clearBtn} ${size === 'large' ? styles.clearBtnLarge : ''}`}
            onClick={() => {
              setQuery('');
              setResults([]);
              setIsOpen(false);
              setActiveIndex(-1);
              inputRef.current?.focus();
            }}
            aria-label="清除搜尋"
          >
            <svg width={size === 'large' ? 18 : 14} height={size === 'large' ? 18 : 14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>

      {/* ── Dropdown ── */}
      {isOpen && (
        <div className={styles.dropdown}>
          <ul
            id="search-results-list"
            ref={listRef}
            className={styles.list}
            role="listbox"
            aria-label="搜尋結果"
          >
            {/* Loading */}
            {isSearching && (
              <li className={styles.statusItem} role="option" aria-selected={false}>
                <span className={styles.statusSpinner} aria-hidden="true" />
                搜尋中…
              </li>
            )}

            {/* Results */}
            {!isSearching && results.length > 0
              ? results.map((item, idx) => (
                  <li
                    key={item.id}
                    id={`search-item-${idx}`}
                    className={`${styles.resultItem} ${
                      activeIndex === idx ? styles.active : ''
                    }`}
                    role="option"
                    aria-selected={activeIndex === idx}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelect(item.id, item.name);
                    }}
                    onMouseEnter={() => setActiveIndex(idx)}
                  >
                    <div className={styles.resultMain}>
                      <span className={styles.resultName}>
                        {highlight(item.name)}
                      </span>
                      <span className={styles.categoryTag}>{item.category}</span>
                    </div>
                    <div className={styles.resultMeta}>
                      <span className={styles.resultRating}>
                        ★ {item.rating.toFixed(1)}
                      </span>
                      <span className={styles.resultCount}>
                        ({item.reviewCount.toLocaleString()})
                      </span>
                    </div>
                  </li>
                ))
              : null}

            {/* Empty state */}
            {!isSearching && results.length === 0 && debouncedQuery.trim() && (
              <li className={styles.statusItem} role="option" aria-selected={false}>
                {mode === 'filter'
                  ? '無匹配嘅商戶，按 Enter 搜尋全部評論'
                  : '找不到相關商戶'}
              </li>
            )}

            {/* Divider before create-new (navigate mode only) */}
            {showCreateNew && results.length > 0 && (
              <li className={styles.divider} role="separator" />
            )}

            {/* Create new company (navigate mode only) */}
            {showCreateNew && (
              <li
                id={
                  results.length > 0
                    ? `search-item-${results.length}`
                    : 'search-item-create'
                }
                className={`${styles.createItem} ${
                  activeIndex === results.length ? styles.active : ''
                }`}
                role="option"
                aria-selected={activeIndex === results.length}
                onMouseDown={(e) => {
                  e.preventDefault();
                  createNew();
                }}
                onMouseEnter={() => setActiveIndex(results.length)}
              >
                <span className={styles.createIcon} aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                </span>
                <span>
                  建立新商戶：
                  <strong className={styles.createQuery}>{query.trim()}</strong>
                </span>
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
