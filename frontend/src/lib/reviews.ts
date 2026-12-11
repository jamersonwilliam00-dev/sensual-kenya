import { api } from './account';

export interface Review {
  id: string;
  productId: string;
  rating: number;
  name: string;
  location: string;
  comment: string;
  verified: boolean;
  createdAt: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface AdminReview extends Review {
  productName: string;
  email: string;
}

export interface ReviewSummary {
  reviews: Review[];
  count: number;
  average: number;
}

export const loadReviews = (productId: string) =>
  api<ReviewSummary>(`/reviews?productId=${encodeURIComponent(productId)}`);

export const loadMyReview = async (productId: string) =>
  (await api<{ reviews: Review[] }>(`/me/reviews?productId=${encodeURIComponent(productId)}`)).reviews[0] ?? null;

export const submitReview = (review: { productId: string; rating: number; name: string; location: string; comment: string }) =>
  api<{ review: Review }>('/reviews', { method: 'POST', body: JSON.stringify(review) });

/** "Wanjiru Kamau" → "Wanjiru K." so reviews never show a full name by default. */
export function privateName(fullName: string | undefined): string {
  const parts = String(fullName ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  return parts.length === 1 ? parts[0] : `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`;
}
