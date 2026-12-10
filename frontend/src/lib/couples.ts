// Decides whether a product belongs in the Couples' Collection. Shared by the home page and store.
const COUPLES_KEYWORDS = /couple|partner|for two|remote|app[- ]controlled|wearable|c[o0]ck ?ring|vibrating ring|bondage|restraint|game|massage/i;

interface CouplesCandidate {
  name: string;
  category?: string;
  description?: string;
  forCouples?: boolean;
}

export const COUPLES_FILTER = 'Couples';

export function isCouplesCategory(category: string) {
  return /couple/i.test(category);
}

export function isCouplesProduct(product: CouplesCandidate) {
  if (product.forCouples) return true;
  return COUPLES_KEYWORDS.test(`${product.category ?? ''} ${product.name} ${product.description ?? ''}`);
}
