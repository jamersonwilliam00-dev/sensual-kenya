/**
 * Every page has its own clean address, so refreshing, sharing a link or
 * pressing Back keeps the visitor where they were, and search engines can
 * list each page.
 *
 *   /                          home
 *   /adult-toys?category=X     adult toys store, optional category
 *   /lingerie?category=X       lingerie store, optional category
 *   /product/main-4            product page (id products:main:4)
 *   /checkout/main-4           checkout for a product (reload shows the product)
 *   /cart  /contact  /account  /privacy  /faq
 *   /blog  /blog/<id>          journal list, one article
 *
 * Old links like /#/product/products:main:4 still work: App turns them into
 * the clean address. The secret admin path is handled separately in App.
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
  faq: 'faq',
};

const STORES: Record<string, string> = {
  'adult-toys': 'main-store',
  lingerie: 'lingerie-store',
};

/** "products:main:4" → "main-4"; other ids are kept as they are. */
function productSlug(id: string): string {
  const match = /^products:(main|lingerie):(\d+)$/.exec(id);
  return match ? `${match[1]}-${match[2]}` : id;
}

/** "main-4" → "products:main:4"; anything else is taken as the id itself. */
function productIdFromSlug(slug: string): string {
  const match = /^(main|lingerie)-(\d+)$/.exec(slug);
  return match ? `products:${match[1]}:${match[2]}` : slug;
}

/** Reads an address such as "/lingerie?category=Robes" (path plus optional query). */
export function parsePath(address: string): Route | null {
  const [path, query] = address.replace(/^#?\/?/, '').split('?');
  const params = new URLSearchParams(query ?? '');
  const parts = path.split('/').filter(Boolean).map((part) => {
    try {
      return decodeURIComponent(part);
    } catch {
      return part;
    }
  });
  if (parts.length === 0) return { section: 'home' };
  const [head, id] = parts;

  if (head in STORES) return { section: STORES[head], category: params.get('category') };
  if (head === 'blog') return { section: 'blog', article: id ?? null };
  if ((head === 'product' || head === 'checkout') && id) {
    return { section: head === 'product' ? 'product-detail' : 'checkout', productId: productIdFromSlug(id) };
  }
  if (head in SIMPLE && parts.length === 1) return { section: SIMPLE[head] };
  return null;
}

/** The current page's route, from the address bar. */
export function currentRoute(): Route | null {
  return parsePath(window.location.pathname + window.location.search);
}

/** The address for a route ("/" for the home page). */
export function pathFor(route: Route): string {
  // ':' is allowed in a path and keeps links readable (/blog/blog:123)
  const enc = (value: string) => encodeURIComponent(value).replace(/%3A/gi, ':');
  switch (route.section) {
    case 'main-store':
    case 'lingerie-store': {
      const slug = route.section === 'main-store' ? 'adult-toys' : 'lingerie';
      return `/${slug}${route.category ? `?category=${enc(route.category)}` : ''}`;
    }
    case 'product-detail':
      return route.productId ? `/product/${enc(productSlug(route.productId))}` : '/';
    case 'checkout':
      return route.productId ? `/checkout/${enc(productSlug(route.productId))}` : '/';
    case 'blog':
      return route.article ? `/blog/${enc(route.article)}` : '/blog';
    case 'cart':
      return '/cart';
    case 'contact':
      return '/contact';
    case 'privacy':
      return '/privacy';
    case 'faq':
      return '/faq';
    case 'dashboard':
      return '/account';
    default:
      return '/';
  }
}

/** True when the address is the secret admin page, as /<path> or the old /#/<path>. */
export function isAdminAddress(): boolean {
  const secret = import.meta.env.VITE_ADMIN_PATH;
  if (!secret) return false;
  return window.location.pathname.replace(/^\/|\/$/g, '') === secret || window.location.hash.slice(2) === secret;
}

/** The secret admin page's address. */
export function adminPath(): string {
  return `/${import.meta.env.VITE_ADMIN_PATH}`;
}

/**
 * Turns an old hash link (/#/product/products:main:4, /#/<admin>) into the
 * clean address, without adding a history entry. Sign-in returns
 * (#access_token=...) are left alone for Supabase to read.
 */
export function upgradeLegacyHash(): void {
  const { hash } = window.location;
  if (!hash.startsWith('#/')) return;
  const secret = import.meta.env.VITE_ADMIN_PATH;
  let target: string;
  if (secret && hash.slice(2) === secret) {
    target = adminPath();
  } else {
    const route = parsePath(hash);
    target = route ? pathFor(route) : '/';
  }
  window.history.replaceState(null, '', target);
}
