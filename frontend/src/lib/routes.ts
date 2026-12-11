/**
 * Every page has its own address in the URL hash, so refreshing, sharing a
 * link or pressing Back keeps the visitor where they were.
 *
 *   (no hash)                  home
 *   #/adult-toys?category=X    adult toys store, optional category
 *   #/lingerie?category=X      lingerie store, optional category
 *   #/product/<id>             product page
 *   #/checkout/<id>            checkout for a product (reload shows the product)
 *   #/cart  #/contact  #/account  #/privacy
 *   #/blog  #/blog/<id>        journal list, one article
 *
 * The secret admin path is handled separately in App and is never produced here.
 */

export interface Route {
  section: string;
  category?: string | null;
  article?: string | null;
  productId?: string | null;
}

const SIMPLE: Record<string, string> = {
  cart: 'cart',
  contact: 'contact',
  privacy: 'privacy',
  account: 'dashboard',
  blog: 'blog',
};

const STORES: Record<string, string> = {
  'adult-toys': 'main-store',
  lingerie: 'lingerie-store',
};

/** Reads a hash such as "#/lingerie?category=Robes". Returns null for anything unknown. */
export function parseHash(hash: string): Route | null {
  const raw = hash.replace(/^#\/?/, '');
  if (!raw) return { section: 'home' };

  const [path, query] = raw.split('?');
  const params = new URLSearchParams(query ?? '');
  const parts = path.split('/').filter(Boolean).map((part) => {
    try {
      return decodeURIComponent(part);
    } catch {
      return part;
    }
  });
  const [head, id] = parts;

  if (head in STORES) return { section: STORES[head], category: params.get('category') };
  if (head === 'blog') return { section: 'blog', article: id ?? null };
  if ((head === 'product' || head === 'checkout') && id) {
    return { section: head === 'product' ? 'product-detail' : 'checkout', productId: id };
  }
  if (head in SIMPLE && parts.length === 1) return { section: SIMPLE[head] };
  return null;
}

/** The hash for a route, or '' for the home page. */
export function hashFor(route: Route): string {
  // ':' is fine in a hash and keeps links readable (#/product/products:main:4)
  const enc = (value: string) => encodeURIComponent(value).replace(/%3A/gi, ':');
  switch (route.section) {
    case 'main-store':
    case 'lingerie-store': {
      const slug = route.section === 'main-store' ? 'adult-toys' : 'lingerie';
      return `#/${slug}${route.category ? `?category=${enc(route.category)}` : ''}`;
    }
    case 'product-detail':
      return route.productId ? `#/product/${enc(route.productId)}` : '';
    case 'checkout':
      return route.productId ? `#/checkout/${enc(route.productId)}` : '';
    case 'blog':
      return route.article ? `#/blog/${enc(route.article)}` : '#/blog';
    case 'cart':
      return '#/cart';
    case 'contact':
      return '#/contact';
    case 'privacy':
      return '#/privacy';
    case 'dashboard':
      return '#/account';
    default:
      return '';
  }
}
