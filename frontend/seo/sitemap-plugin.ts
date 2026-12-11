/**
 * Writes build/sitemap.xml when the site is built, listing the shop pages,
 * every product and every journal article, so search engines can find them.
 * If the shop can't be reached during the build, the sitemap still lists the
 * fixed pages and the articles that ship with the site; the build never fails.
 */
import type { Plugin } from 'vite';
import { ARTICLES } from '../src/content/articles';
import { GOSSIP } from '../src/content/gossip';
import { pathFor } from '../src/lib/routes';
import { SITE_URL } from '../src/lib/seo';
import { projectId, publicAnonKey } from '../src/utils/supabase/info';

const API = `https://${projectId}.supabase.co/functions/v1/make-server-afd25991`;

interface Entry {
  path: string;
  lastmod?: string;
  priority: string;
}

export async function fetchList(path: string, key: string): Promise<any[]> {
  try {
    const res = await fetch(`${API}${path}`, {
      headers: { Authorization: `Bearer ${publicAnonKey}` },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return Array.isArray(data[key]) ? data[key] : [];
  } catch (error) {
    console.warn(`[sitemap] could not load ${path}: ${error}`);
    return [];
  }
}

const day = (value: unknown) => {
  const date = new Date(String(value ?? ''));
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString().slice(0, 10);
};

const xmlEscape = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function buildSitemap(): Promise<string> {
  const [products, adminPosts] = await Promise.all([fetchList('/products', 'products'), fetchList('/blog', 'posts')]);

  const entries: Entry[] = [
    { path: '/', priority: '1.0' },
    { path: pathFor({ section: 'main-store' }), priority: '0.9' },
    { path: pathFor({ section: 'lingerie-store' }), priority: '0.9' },
    { path: pathFor({ section: 'blog' }), priority: '0.7' },
    { path: pathFor({ section: 'faq' }), priority: '0.7' },
    { path: pathFor({ section: 'contact' }), priority: '0.5' },
    { path: pathFor({ section: 'privacy' }), priority: '0.2' },
  ];

  for (const product of products) {
    if (!product?.id || product.inStock === false) continue;
    entries.push({
      path: pathFor({ section: 'product-detail', productId: String(product.id) }),
      lastmod: day(product.updatedAt ?? product.createdAt),
      priority: '0.8',
    });
  }

  const posts = [
    ...adminPosts.map((post) => ({ id: String(post.id), date: post.updatedAt ?? post.createdAt })),
    ...[...ARTICLES, ...GOSSIP].map((post) => ({ id: post.id, date: post.createdAt })),
  ];
  for (const post of posts) {
    entries.push({ path: pathFor({ section: 'blog', article: post.id }), lastmod: day(post.date), priority: '0.6' });
  }

  const seen = new Set<string>();
  const urls = entries
    .filter((entry) => !seen.has(entry.path) && seen.add(entry.path))
    .map((entry) =>
      [
        '  <url>',
        `    <loc>${xmlEscape(SITE_URL + entry.path)}</loc>`,
        entry.lastmod ? `    <lastmod>${entry.lastmod}</lastmod>` : '',
        `    <priority>${entry.priority}</priority>`,
        '  </url>',
      ]
        .filter(Boolean)
        .join('\n'),
    );

  console.log(`[sitemap] ${urls.length} pages (${products.length} products from the shop)`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

export function sitemap(): Plugin {
  return {
    name: 'sensual-kenya-sitemap',
    apply: 'build',
    async generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: await buildSitemap() });
    },
  };
}
