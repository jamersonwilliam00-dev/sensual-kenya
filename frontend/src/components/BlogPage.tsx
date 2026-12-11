import { pathFor } from '../lib/routes';
import { setPageMeta } from '../lib/seo';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Calendar, Clock, Heart, Search, Share2, Sparkles, PenLine } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Skeleton } from './ui/skeleton';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { ProductCard } from './ProductCard';
import { ArticleBody } from './blog/ArticleBody';
import { IMAGES } from '../config/images';
import { videoSource } from '../lib/product';
import {
  KIND_LABEL,
  formatPostDate,
  loadBlogPosts,
  loadShopProducts,
  postCover,
  storyProducts,
  type BlogPost,
  type ShopProduct,
} from '../lib/blog';
import { ARTICLE_CATEGORIES } from '../content/articles';

interface BlogPageProps {
  onNavigate: (section: string) => void;
  onAddToCart?: (product: any) => void;
  onViewProduct?: (productId: string) => void;
  /** Article to open first, e.g. from a shared link or the home page */
  initialArticleId?: string | null;
}

const PAGE_SIZE = 12;
const LIKES_KEY = 'sensual-kenya-liked-posts';

export function BlogPage({ onNavigate, onAddToCart, onViewProduct, initialArticleId }: BlogPageProps) {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [selectedId, setSelectedId] = useState<string | null>(initialArticleId ?? null);
  const [liked, setLiked] = useState<Set<string>>(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem(LIKES_KEY) ?? '[]'));
    } catch {
      return new Set();
    }
  });

  useEffect(() => {
    let active = true;
    Promise.all([loadBlogPosts(), loadShopProducts()]).then(([loadedPosts, loadedProducts]) => {
      if (!active) return;
      setPosts(loadedPosts);
      setProducts(loadedProducts);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  // The address bar (owned by App) decides which article is open, so refresh,
  // sharing and the back button all work.
  useEffect(() => {
    setSelectedId(initialArticleId ?? null);
  }, [initialArticleId]);

  const selected = posts.find((post) => post.id === selectedId) ?? null;

  // The article's own title and summary for search results and shared links
  useEffect(() => {
    if (!selected) return;
    setPageMeta({
      title: selected.title,
      description: selected.excerpt,
      path: pathFor({ section: 'blog', article: selected.id }),
      image: postCover(selected, products).src,
    });
  }, [selected, products]);

  const openArticle = (id: string) => onNavigate(`blog?article=${encodeURIComponent(id)}`);

  const closeArticle = () => onNavigate('blog');

  const toggleLike = (id: string) => {
    const next = new Set(liked);
    if (next.has(id)) next.delete(id);
    else {
      next.add(id);
      toast.success('Saved to your favourites');
    }
    setLiked(next);
    localStorage.setItem(LIKES_KEY, JSON.stringify([...next]));
  };

  const share = async (post: BlogPost) => {
    const url = `${window.location.origin}${pathFor({ section: 'blog', article: post.id })}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: post.title, text: post.excerpt, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success('Link copied');
      }
    } catch {
      // Sharing was cancelled
    }
  };

  const categories = useMemo(() => {
    const present = new Set(posts.map((post) => post.category));
    const ordered = ['Gossip & Fun', ...ARTICLE_CATEGORIES].filter((name) => present.has(name));
    const others = [...present].filter((name) => !ordered.includes(name));
    return ['All', ...ordered, ...others];
  }, [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const inCategory = category === 'All' || post.category === category;
      const matches = !q || `${post.title} ${post.excerpt} ${post.category}`.toLowerCase().includes(q);
      return inCategory && matches;
    });
  }, [posts, category, query]);

  if (selected) {
    return (
      <ArticleView
        post={selected}
        posts={posts}
        products={products}
        liked={liked.has(selected.id)}
        onLike={() => toggleLike(selected.id)}
        onShare={() => share(selected)}
        onBack={closeArticle}
        onOpenArticle={openArticle}
        onNavigate={onNavigate}
        onAddToCart={onAddToCart}
        onViewProduct={onViewProduct}
      />
    );
  }

  const showFeatured = category === 'All' && !query.trim() && filtered.length > 0;
  const featured = showFeatured ? filtered[0] : null;
  const list = showFeatured ? filtered.slice(1) : filtered;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="relative overflow-hidden text-white">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${IMAGES.headers.blog})` }} />
        <div className="absolute inset-0 bg-gradient-to-br from-black/75 via-pink-900/65 to-purple-900/75" />
        <div className="container relative z-10 mx-auto px-4 py-16 text-center sm:py-20">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-pink-200">The Sensual Kenya Journal</p>
          <h1 className="mb-4 text-white drop-shadow-2xl">Stories, Guides & Gossip</h1>
          <p className="mx-auto max-w-2xl text-lg text-white/90">
            Honest advice on pleasure and wellness, couples' ideas, product guides and a little fun.
          </p>
          {!loading && (
            <p className="mt-5 text-sm text-white/70">{posts.length} articles · New stories every week</p>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 sm:py-10">
        {/* Filters */}
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:px-0">
            {categories.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => {
                  setCategory(name);
                  setVisible(PAGE_SIZE);
                }}
                className={`shrink-0 rounded-full border px-4 py-2 text-sm transition ${
                  category === name
                    ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                    : 'border-border bg-background text-foreground/80 hover:border-primary/50 hover:text-primary'
                }`}
              >
                {name}
              </button>
            ))}
          </div>
          <div className="relative w-full lg:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search articles..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisible(PAGE_SIZE);
              }}
              className="pl-10"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <p className="mb-2 text-lg">No articles found</p>
            <p className="text-sm text-muted-foreground">Try another search or category.</p>
          </div>
        ) : (
          <>
            {featured && (
              <FeaturedCard post={featured} products={products} onOpen={() => openArticle(featured.id)} />
            )}

            <div className="grid gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
              {list.slice(0, visible).map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  products={products}
                  liked={liked.has(post.id)}
                  onLike={() => toggleLike(post.id)}
                  onOpen={() => openArticle(post.id)}
                />
              ))}
            </div>

            {list.length > visible && (
              <div className="mt-12 text-center">
                <Button variant="outline" size="lg" onClick={() => setVisible((count) => count + PAGE_SIZE)}>
                  Load more stories ({list.length - visible} more)
                </Button>
              </div>
            )}
          </>
        )}

        {/* Shop CTA */}
        {!loading && (
          <div className="mt-16 rounded-3xl bg-gradient-to-r from-pink-50 to-purple-50 p-10 text-center dark:from-pink-950/30 dark:to-purple-950/30 sm:p-12">
            <h2 className="mb-3">Ready to try something new?</h2>
            <p className="mx-auto mb-6 max-w-xl text-muted-foreground">
              Discreet packaging, countrywide delivery and M-Pesa payment.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button onClick={() => onNavigate('main-store')}>Browse adult toys</Button>
              <Button variant="outline" onClick={() => onNavigate('lingerie-store')}>Browse lingerie</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Meta({ post, compact = false }: { post: BlogPost; compact?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
      <span className="flex items-center gap-1.5">
        <Calendar className="h-3.5 w-3.5" />
        {formatPostDate(post.createdAt, compact ? 'short' : 'long')}
      </span>
      <span className="flex items-center gap-1.5">
        <Clock className="h-3.5 w-3.5" />
        {post.readTime} min read
      </span>
    </div>
  );
}

function CategoryTag({ post }: { post: BlogPost }) {
  return (
    <span className="flex flex-wrap items-center gap-2">
      <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">{post.category}</span>
      {post.kind && (
        <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
          {KIND_LABEL[post.kind]}
        </span>
      )}
    </span>
  );
}

function FeaturedCard({ post, products, onOpen }: { post: BlogPost; products: ShopProduct[]; onOpen: () => void }) {
  const cover = postCover(post, products);
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group mb-12 grid w-full overflow-hidden rounded-3xl border border-border bg-card text-left shadow-sm transition hover:shadow-xl md:grid-cols-2"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-muted md:aspect-auto md:min-h-[360px]">
        <ImageWithFallback
          src={cover.src}
          fallbackSrc={cover.fallback}
          alt={post.title}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <span className="absolute left-4 top-4 rounded-full bg-primary px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-primary-foreground shadow">
          Latest
        </span>
      </div>
      <div className="flex flex-col justify-center gap-4 p-6 sm:p-10">
        <CategoryTag post={post} />
        <h2 className="text-2xl leading-tight transition group-hover:text-primary sm:text-3xl">{post.title}</h2>
        <p className="text-muted-foreground">{post.excerpt}</p>
        <Meta post={post} />
        <span className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-primary">
          Read the story <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
        </span>
      </div>
    </button>
  );
}

function PostCard({
  post,
  products,
  liked,
  onLike,
  onOpen,
}: {
  post: BlogPost;
  products: ShopProduct[];
  liked?: boolean;
  onLike?: () => void;
  onOpen: () => void;
}) {
  const cover = postCover(post, products);
  return (
    <article className="group flex flex-col">
      <button type="button" onClick={onOpen} className="relative block aspect-[16/10] overflow-hidden rounded-2xl bg-muted">
        <ImageWithFallback
          src={cover.src}
          fallbackSrc={cover.fallback}
          alt={post.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {post.video && (
          <span className="absolute bottom-3 left-3 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-medium text-white">▶ Video</span>
        )}
      </button>
      <div className="flex flex-1 flex-col pt-4">
        <div className="mb-2 flex items-start justify-between gap-3">
          <CategoryTag post={post} />
          {onLike && (
          <button
            type="button"
            onClick={onLike}
            aria-label={liked ? 'Remove from favourites' : 'Save to favourites'}
            className="-mr-1 -mt-1 rounded-full p-1.5 text-muted-foreground transition hover:text-primary"
          >
            <Heart className={`h-4 w-4 ${liked ? 'fill-primary text-primary' : ''}`} />
          </button>
          )}
        </div>
        <button type="button" onClick={onOpen} className="text-left">
          <h3 className="mb-2 text-lg leading-snug transition group-hover:text-primary">{post.title}</h3>
          <p className="mb-4 line-clamp-2 text-sm text-muted-foreground">{post.excerpt}</p>
        </button>
        <div className="mt-auto">
          <Meta post={post} compact />
        </div>
      </div>
    </article>
  );
}

function ArticleView({
  post,
  posts,
  products,
  liked,
  onLike,
  onShare,
  onBack,
  onOpenArticle,
  onNavigate,
  onAddToCart,
  onViewProduct,
}: {
  post: BlogPost;
  posts: BlogPost[];
  products: ShopProduct[];
  liked: boolean;
  onLike: () => void;
  onShare: () => void;
  onBack: () => void;
  onOpenArticle: (id: string) => void;
  onNavigate: (section: string) => void;
  onAddToCart?: (product: any) => void;
  onViewProduct?: (productId: string) => void;
}) {
  const cover = postCover(post, products);
  const video = videoSource(post.video);
  const shop = storyProducts(post, products, 4);
  const more = [
    ...posts.filter((other) => other.id !== post.id && other.category === post.category),
    ...posts.filter((other) => other.id !== post.id && other.category !== post.category),
  ].slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 sm:py-8">
        <Button variant="ghost" onClick={onBack} className="mb-6 -ml-2">
          <ArrowLeft className="mr-2 h-4 w-4" />
          All stories
        </Button>

        <article className="mx-auto max-w-3xl">
          <header className="mb-8">
            <div className="mb-4">
              <CategoryTag post={post} />
            </div>
            <h1 className="mb-5 text-3xl leading-tight sm:text-[2.6rem]">{post.title}</h1>
            <p className="mb-6 text-lg text-muted-foreground">{post.excerpt}</p>
            <div className="flex flex-wrap items-center justify-between gap-4 border-y border-border py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <PenLine className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-medium">{post.author ?? 'Sensual Kenya Team'}</p>
                  <Meta post={post} />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant={liked ? 'default' : 'outline'} size="sm" onClick={onLike} className="gap-2">
                  <Heart className={`h-4 w-4 ${liked ? 'fill-current' : ''}`} />
                  {liked ? 'Saved' : 'Save'}
                </Button>
                <Button variant="outline" size="sm" onClick={onShare} className="gap-2">
                  <Share2 className="h-4 w-4" />
                  Share
                </Button>
              </div>
            </div>
          </header>

          {video ? (
            <div className="mb-10 aspect-video overflow-hidden rounded-2xl bg-black shadow-lg">
              {video.kind === 'embed' ? (
                <iframe
                  src={video.src}
                  title={post.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video src={video.src} controls playsInline className="h-full w-full" />
              )}
            </div>
          ) : (
            <div className="mb-10 aspect-[16/9] overflow-hidden rounded-2xl bg-muted shadow-lg">
              <ImageWithFallback src={cover.src} fallbackSrc={cover.fallback} alt={post.title} className="h-full w-full object-cover" />
            </div>
          )}

          <ArticleBody content={post.content} onNavigate={onNavigate} onOpenArticle={onOpenArticle} />

          {post.sources && post.sources.length > 0 && (
            <aside className="mt-10 rounded-2xl border border-border bg-muted/40 p-6">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-muted-foreground">Sources</h2>
              <ol className="space-y-2 text-sm">
                {post.sources.map((source, i) => (
                  <li key={source.url} className="flex gap-2">
                    <span className="text-muted-foreground">{i + 1}.</span>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary"
                    >
                      {source.label}
                    </a>
                  </li>
                ))}
              </ol>
              <p className="mt-4 text-xs text-muted-foreground">
                This article is general information, not medical advice. Speak to a doctor about any health concerns.
              </p>
            </aside>
          )}
        </article>

        {/* Shop this story */}
        {shop.length > 0 && (
          <section className="mx-auto mt-16 max-w-5xl">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">Shop this story</p>
                <h2 className="text-2xl">Products mentioned</h2>
              </div>
              <Button variant="ghost" onClick={() => onNavigate('main-store')} className="hidden gap-2 sm:inline-flex">
                Shop all <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
              {shop.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={(item) => onAddToCart?.(item)}
                  onViewProduct={onViewProduct}
                />
              ))}
            </div>
          </section>
        )}

        {/* More stories */}
        {more.length > 0 && (
          <section className="mx-auto mt-16 max-w-5xl border-t border-border pt-12">
            <div className="mb-6 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <h2 className="text-2xl">More stories</h2>
            </div>
            <div className="grid gap-8 md:grid-cols-3">
              {more.map((other) => (
                <PostCard
                  key={other.id}
                  post={other}
                  products={products}
                  onOpen={() => onOpenArticle(other.id)}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
