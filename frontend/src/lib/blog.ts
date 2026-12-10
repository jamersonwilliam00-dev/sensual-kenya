import { ARTICLES, type Article } from '../content/articles';
import { GOSSIP, type GossipKind } from '../content/gossip';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { productImages } from './product';
import { IMAGES, productArt } from '../config/images';

export interface BlogPost extends Article {
  kind?: GossipKind;
  likes?: number;
}

export interface ShopProduct {
  id: string;
  name: string;
  price: number;
  category: string;
  store: string;
  image?: string;
  images?: string[];
  inStock?: boolean;
  forCouples?: boolean;
  colors?: { name: string; hex: string; image?: string }[];
}

const API = `https://${projectId}.supabase.co/functions/v1/make-server-afd25991`;
const headers = { Authorization: `Bearer ${publicAnonKey}` };

/** Words per minute for estimating reading time of posts written in the admin panel. */
const WPM = 220;

function fromAdmin(post: any): BlogPost {
  const content = String(post.content ?? '');
  return {
    id: String(post.id),
    title: String(post.title ?? 'Untitled'),
    excerpt: String(post.excerpt ?? content.replace(/[#>*_\[\]()-]/g, '').slice(0, 160)),
    category: String(post.category ?? 'Wellness').trim(),
    createdAt: post.createdAt ?? post.updatedAt ?? new Date().toISOString(),
    readTime: post.readTime ?? Math.max(2, Math.round(content.split(/\s+/).length / WPM)),
    content,
    image: post.image || undefined,
    video: post.video || undefined,
    products: Array.isArray(post.products) ? post.products : undefined,
    author: post.author || 'Sensual Kenya Team',
  };
}

/** Published articles plus anything written in the admin panel, newest first. */
export async function loadBlogPosts(): Promise<BlogPost[]> {
  let admin: BlogPost[] = [];
  try {
    const res = await fetch(`${API}/blog`, { headers });
    const data = await res.json();
    admin = (data.posts ?? []).map(fromAdmin);
  } catch (error) {
    console.error('Error loading blog posts:', error);
  }
  const all: BlogPost[] = [...admin, ...ARTICLES, ...GOSSIP];
  const seen = new Set<string>();
  return all
    .filter((post) => (seen.has(post.id) ? false : (seen.add(post.id), true)))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/** Both stores' products, for "Shop this story" and article covers. */
export async function loadShopProducts(): Promise<ShopProduct[]> {
  const stores = ['main', 'lingerie'];
  const results = await Promise.all(
    stores.map(async (store) => {
      try {
        const res = await fetch(`${API}/products?store=${store}`, { headers });
        const data = await res.json();
        return (data.products ?? []) as ShopProduct[];
      } catch {
        return [];
      }
    })
  );
  return results.flat();
}

const normal = (value?: string) => (value ?? '').trim().toLowerCase();

/** Products to show under an article: the ones it lists, topped up from its shop category. */
export function storyProducts(post: BlogPost, products: ShopProduct[], limit = 4): ShopProduct[] {
  const byId = new Map(products.map((product) => [product.id, product]));
  const picked = (post.products ?? [])
    .map((id) => byId.get(id))
    .filter((product): product is ShopProduct => !!product && product.inStock !== false);

  if (picked.length < 2 && post.shopCategory) {
    for (const product of products) {
      if (picked.length >= limit) break;
      if (normal(product.category) === normal(post.shopCategory) && !picked.includes(product)) picked.push(product);
    }
  }
  return picked.slice(0, limit);
}

/** The article's own image, else the photo of the first product it features, else brand artwork. */
export function postCover(post: BlogPost, products: ShopProduct[]): { src: string; fallback: string } {
  const featured = storyProducts(post, products, 6);
  const fallback = featured[0] ? productArt(featured[0]) : IMAGES.blogPost;
  if (post.image) return { src: post.image, fallback };
  const photo = featured.map((product) => productImages(product)[0]).find(Boolean);
  return { src: photo ?? fallback, fallback };
}

export function formatPostDate(iso: string, style: 'long' | 'short' = 'long') {
  return new Date(iso).toLocaleDateString('en-KE', {
    day: 'numeric',
    month: style === 'long' ? 'long' : 'short',
    year: 'numeric',
  });
}

export const KIND_LABEL: Record<GossipKind, string> = {
  story: 'Short story',
  letter: 'Ask Auntie',
  myths: 'Myth busting',
};
