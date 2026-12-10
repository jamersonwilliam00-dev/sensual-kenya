// Branded artwork shipped with the site (public/images/brand), so no image depends on an outside host.
const brand = (name: string) => `/images/brand/${name}.svg`;

export const IMAGES = {
  productPlaceholder: brand('product-placeholder'),
  hero: brand('hero'),
  categories: {
    toys: brand('toys'),
    lingerie: brand('lingerie'),
    couples: brand('couples'),
    accessories: brand('accessories'),
  },
  headers: {
    store: brand('header-store'),
    lingerie: brand('header-lingerie'),
    blog: brand('header-blog'),
    contact: brand('header-contact'),
  },
  blogPost: brand('blog-post'),
};

const LINGERIE_WORDS = /lingerie|bra\b|bras\b|pant(y|ies)|thong|bodysuit|babydoll|teddy|robe|stocking|fishnet|corset|garter|lace|satin|pajama|pyjama|nightie|chemise|sexy set/i;
const ACCESSORY_WORDS = /accessor|lubric|lube|clean|care|oil|candle|batter|charger|storage|condom|spray|gel/i;
const COUPLES_WORDS = /couple|partner|for two|remote|app[- ]controlled|wearable|c[o0]ck ?ring|vibrating ring|bondage|restraint|game|massage/i;

interface ArtCandidate {
  name?: string;
  category?: string;
  store?: string;
  forCouples?: boolean;
}

/** Branded artwork matched to the kind of product, used when a product has no photo of its own. */
export function productArt(product: ArtCandidate) {
  const text = `${product.category ?? ''} ${product.name ?? ''}`;
  if (product.store === 'lingerie' || LINGERIE_WORDS.test(text)) return IMAGES.categories.lingerie;
  if (product.forCouples || COUPLES_WORDS.test(text)) return IMAGES.categories.couples;
  if (ACCESSORY_WORDS.test(text)) return IMAGES.categories.accessories;
  return IMAGES.categories.toys;
}
