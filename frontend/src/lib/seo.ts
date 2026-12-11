/**
 * Page titles, descriptions and share details. Each page sets its own so
 * search results and browser tabs show what the page is about.
 */

export const SITE_URL = 'https://www.sensualkenya.co.ke';
export const SITE_NAME = 'Sensual Kenya';
export const DEFAULT_TITLE = 'Sensual Kenya | Premium Adult Toys & Lingerie Shop in Kenya | Discreet Delivery';
export const DEFAULT_DESCRIPTION =
  'Shop premium adult toys, lingerie, and intimate wellness products in Kenya. Discreet delivery across Nairobi, Mombasa & nationwide. Quality products for couples & individuals.';
export const DEFAULT_IMAGE = `${SITE_URL}/images/og-image.jpg`;

export interface PageMeta {
  /** Page title without the shop name; omit for the home page. */
  title?: string;
  description?: string;
  /** Address of the page, e.g. "/product/main-4". Defaults to the current address. */
  path?: string;
  image?: string;
  /** Keep the page out of search results (cart, account, checkout). */
  noindex?: boolean;
}

function setMeta(attr: 'name' | 'property', key: string, value: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.content = value;
}

/** Short plain-text summary for a description tag. */
export function summary(text: string | undefined, max = 160): string {
  const plain = String(text ?? '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (plain.length <= max) return plain;
  return `${plain.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
}

export function setPageMeta(meta: PageMeta = {}) {
  const title = meta.title ? `${meta.title} | ${SITE_NAME}` : DEFAULT_TITLE;
  const description = summary(meta.description) || DEFAULT_DESCRIPTION;
  const path = meta.path ?? window.location.pathname + window.location.search;
  const url = SITE_URL + (path === '/' ? '/' : path);
  const image = !meta.image
    ? DEFAULT_IMAGE
    : /^https?:\/\//.test(meta.image)
      ? meta.image
      : meta.image.startsWith('/')
        ? SITE_URL + meta.image
        : DEFAULT_IMAGE;

  document.title = title;
  setMeta('name', 'title', title);
  setMeta('name', 'description', description);
  setMeta('name', 'robots', meta.noindex ? 'noindex, follow' : 'index, follow');
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', description);
  setMeta('property', 'og:url', url);
  setMeta('property', 'og:image', image);
  setMeta('property', 'twitter:title', title);
  setMeta('property', 'twitter:description', description);
  setMeta('property', 'twitter:url', url);
  setMeta('property', 'twitter:image', image);

  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = url;
}

/** Adds (or with null, removes) structured data Google reads for rich results, e.g. product price and stars. */
export function setStructuredData(id: string, data: object | null) {
  const elementId = `ld-${id}`;
  document.getElementById(elementId)?.remove();
  if (!data) return;
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.id = elementId;
  script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
  document.head.appendChild(script);
}
