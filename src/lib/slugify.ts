/**
 * Convert a company name into a URL-safe slug.
 * e.g. "Hang Seng Bank" → "hang-seng-bank"
 *      "ABC 茶餐廳!!" → "abc-茶餐廳"
 */
export function slugify(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')          // spaces → dashes
    .replace(/[^\w\u4e00-\u9fff-]/g, '') // remove special chars, keep CJK
    .replace(/-+/g, '-')           // collapse multi-dash
    .replace(/^-|-$/g, '')         // trim leading/trailing dash
    || 'company';                  // fallback
}

/**
 * Generate a unique slug by appending a suffix if the base slug already exists.
 * In practice, the API route checks uniqueness and calls this if needed.
 */
export function uniqueSlug(base: string, suffix: number): string {
  return suffix === 0 ? base : `${base}-${suffix}`;
}
