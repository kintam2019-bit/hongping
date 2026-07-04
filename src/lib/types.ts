// ─── Search ───
export interface SearchResult {
  id: string;       // slug
  name: string;
  category: string;
  rating: number;
  reviewCount: number;
}

// ─── Review (for listing / cards) ───
export interface ReviewItem {
  id: string;
  companyId: string;  // slug
  company: {
    name: string;
    category: string;
    logoUrl: string | null;
  };
  author: string;
  rating: number;
  title: string;
  content: string;
  createdAt: string;
}

// ─── Company Detail ───
export interface CompanyDetail {
  id: string;       // slug
  name: string;
  category: string;
  description: string | null;
  address: string | null;
  phone: string | null;
  website: string | null;
  about: string | null;
  logoUrl: string | null;
  createdAt: string;
  averageRating: number;
  totalReviews: number;
  reviews: CompanyReviewItem[];
}

export interface CompanyReviewItem {
  id: string;
  author: string;
  rating: number;
  title: string;
  content: string;
  createdAt: string;
}
