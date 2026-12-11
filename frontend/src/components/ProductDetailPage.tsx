import { DiscreetPromise } from './DiscreetPromise';
import { ProductReviews } from './ProductReviews';
import { Stars } from './Stars';
import type { Customer } from '../lib/account';
import type { ReviewSummary } from '../lib/reviews';
import { setPageMeta, setStructuredData, summary, SITE_URL } from '../lib/seo';
import { pathFor } from '../lib/routes';
import { useState, useEffect } from 'react';
import { Check, ChevronLeft, ChevronRight, PlayCircle } from 'lucide-react';
import { ArrowLeft, ShoppingCart, Package, Shield, Truck, CreditCard, Mail, Phone, MapPin, MessageCircle, Sparkles } from 'lucide-react';
import { motion } from "framer-motion";
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { toast } from 'sonner@2.0.3';
import { STORE } from '../config/payment';
import { productArt } from '../config/images';
import { productImages, productColors, videoSource, type ProductColor } from '../lib/product';

interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  image?: string;
  description?: string;
  inStock?: boolean;
  store: string;
  images?: string[];
  video?: string;
  colors?: ProductColor[];
  color?: string;
}

interface ProductDetailPageProps {
  productId: string;
  onBack: () => void;
  onAddToCart: (product: Product) => void;
  onCheckout?: (product: Product) => void;
  customer?: Customer | null;
  onShowAuth?: () => void;
}

export function ProductDetailPage({ productId, onBack, onAddToCart, onCheckout, customer, onShowAuth }: ProductDetailPageProps) {
  const [reviewSummary, setReviewSummary] = useState<ReviewSummary | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [currentId, setCurrentId] = useState(productId);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showVideo, setShowVideo] = useState(false);
  const [selectedColor, setSelectedColor] = useState<ProductColor | null>(null);

  useEffect(() => {
    setCurrentId(productId);
  }, [productId]);

  useEffect(() => {
    loadProduct(currentId);
  }, [currentId]);

  const loadProduct = async (productId: string) => {
    setLoading(true);
    setActiveIndex(0);
    setShowVideo(false);
    setSelectedColor(null);
    try {
      // Fetch the specific product
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-afd25991/products/${productId}`,
        {
          headers: { Authorization: `Bearer ${publicAnonKey}` }
        }
      );
      const data = await response.json();
      setProduct(data.product);
      if (data.product) {
        const p = data.product;
        const about = (summary(p.description, 120) || `${p.name} from Sensual Kenya`).replace(/[.!?…]*$/, '.');
        const price = Number(p.price) ? ` KES ${Number(p.price).toLocaleString('en-KE')}.` : '';
        setPageMeta({
          title: p.name,
          description: `${about}${price} Discreet delivery across Kenya.`,
          path: pathFor({ section: 'product-detail', productId: p.id ?? productId }),
          image: productImages(p)[0],
        });
      } else {
        setPageMeta({ title: 'Product not found', noindex: true });
      }

      // Fetch related products from same category
      if (data.product) {
        const relatedRes = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-afd25991/products?store=${data.product.store}`,
          {
            headers: { Authorization: `Bearer ${publicAnonKey}` }
          }
        );
        const relatedData = await relatedRes.json();
        const related = (relatedData.products || [])
          .filter((p: Product) => p.category === data.product.category && p.id !== productId)
          .slice(0, 4);
        setRelatedProducts(related);
      }
    } catch (error) {
      console.error('Error loading product:', error);
      toast.error('Failed to load product');
    } finally {
      setLoading(false);
    }
  };

  // Product details Google can show in search results: price, stock and (real) star ratings
  useEffect(() => {
    if (!product) return;
    setStructuredData('product', {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: summary(product.description, 300) || undefined,
      image: productImages(product).map((src) => (src.startsWith('/') ? SITE_URL + src : src)),
      category: product.category,
      offers: {
        '@type': 'Offer',
        url: SITE_URL + pathFor({ section: 'product-detail', productId: product.id }),
        priceCurrency: 'KES',
        price: product.price,
        availability: product.inStock === false ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
      },
      ...(reviewSummary && reviewSummary.count > 0
        ? {
            aggregateRating: { '@type': 'AggregateRating', ratingValue: reviewSummary.average, reviewCount: reviewSummary.count },
            review: reviewSummary.reviews.slice(0, 5).map((review) => ({
              '@type': 'Review',
              reviewRating: { '@type': 'Rating', ratingValue: review.rating },
              author: { '@type': 'Person', name: review.name },
              datePublished: review.createdAt.slice(0, 10),
              reviewBody: review.comment,
            })),
          }
        : {}),
    });
    return () => setStructuredData('product', null);
  }, [product, reviewSummary]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-muted rounded w-32" />
            <div className="grid md:grid-cols-2 gap-8">
              <div className="aspect-square bg-muted rounded-lg" />
              <div className="space-y-4">
                <div className="h-8 bg-muted rounded w-3/4" />
                <div className="h-6 bg-muted rounded w-1/4" />
                <div className="h-24 bg-muted rounded" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Product not found</p>
          <Button onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  const images = productImages(product);
  const colors = productColors(product);
  const video = videoSource(product.video);
  const soldOut = product.inStock === false;
  const mainImage = images[activeIndex] ?? images[0];

  const pickColor = (color: ProductColor) => {
    setSelectedColor(color);
    if (color.image) {
      const index = images.indexOf(color.image);
      if (index >= 0) {
        setActiveIndex(index);
        setShowVideo(false);
      }
    }
  };

  // The item that goes to the cart or checkout: the picked colour and its photo.
  const chosenProduct = (): Product | null => {
    if (colors.length > 0 && !selectedColor) {
      toast.error('Please choose a colour first');
      return null;
    }
    if (!selectedColor) return product;
    return {
      ...product,
      color: selectedColor.name,
      image: selectedColor.image || product.image,
    };
  };

  const step = (delta: number) => {
    if (images.length < 2) return;
    setShowVideo(false);
    setActiveIndex((index) => (index + delta + images.length) % images.length);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={onBack}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Products
        </Button>

        {/* Product Detail */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Gallery */}
          <div className="space-y-3">
            <div className="group relative aspect-square overflow-hidden rounded-2xl bg-muted">
              {showVideo && video ? (
                video.kind === 'embed' ? (
                  <iframe
                    src={video.src}
                    title={`${product.name} video`}
                    className="h-full w-full"
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video src={video.src} controls autoPlay playsInline className="h-full w-full bg-black object-contain" />
                )
              ) : (
                <ImageWithFallback
                  src={mainImage}
                  fallbackSrc={productArt(product)}
                  alt={selectedColor ? `${product.name} in ${selectedColor.name}` : product.name}
                  className="w-full h-full object-cover"
                />
              )}
              {soldOut && (
                <Badge className="absolute top-4 right-4" variant="destructive">
                  Out of Stock
                </Badge>
              )}
              {images.length > 1 && !showVideo && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() => step(-1)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-2 shadow-md backdrop-blur transition hover:bg-background"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() => step(1)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-2 shadow-md backdrop-blur transition hover:bg-background"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                  <span className="absolute bottom-3 right-3 rounded-full bg-background/80 px-2.5 py-1 text-xs backdrop-blur">
                    {activeIndex + 1} / {images.length}
                  </span>
                </>
              )}
            </div>

            {(images.length > 1 || video) && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((src, index) => (
                  <button
                    key={src}
                    type="button"
                    aria-label={`Photo ${index + 1}`}
                    onClick={() => {
                      setActiveIndex(index);
                      setShowVideo(false);
                    }}
                    className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition sm:h-20 sm:w-20 ${
                      !showVideo && index === activeIndex ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <ImageWithFallback src={src} fallbackSrc={productArt(product)} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
                {video && (
                  <button
                    type="button"
                    aria-label="Play video"
                    onClick={() => setShowVideo(true)}
                    className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center gap-1 rounded-lg border-2 bg-muted text-xs transition sm:h-20 sm:w-20 ${
                      showVideo ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <PlayCircle className="h-6 w-6" />
                    Video
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-6">
            <div>
              <Badge variant="secondary" className="mb-2">
                {product.category}
              </Badge>
              <h1 className="mb-3">{product.name}</h1>
              {reviewSummary && reviewSummary.count > 0 && (
                <a href="#reviews" className="mb-3 flex w-fit items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                  onClick={(event) => {
                    event.preventDefault();
                    document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  <Stars rating={reviewSummary.average} size={14} />
                  {reviewSummary.average.toFixed(1)} ({reviewSummary.count} {reviewSummary.count === 1 ? 'review' : 'reviews'})
                </a>
              )}
              <p className="text-3xl text-primary mb-4">
                KSh {product.price.toLocaleString()}
              </p>
            </div>

            {colors.length > 0 && (
              <div>
                <p className="mb-3 font-medium">
                  Colour:{' '}
                  <span className="font-normal text-muted-foreground">
                    {selectedColor ? selectedColor.name : 'choose one'}
                  </span>
                </p>
                <div className="flex flex-wrap gap-3">
                  {colors.map((color) => {
                    const active = selectedColor?.name === color.name;
                    return (
                      <button
                        key={color.name}
                        type="button"
                        title={color.name}
                        aria-label={color.name}
                        aria-pressed={active}
                        onClick={() => pickColor(color)}
                        className={`relative h-10 w-10 rounded-full border border-black/15 shadow-sm transition dark:border-white/40 ${
                          active ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : 'hover:scale-110'
                        }`}
                        style={{ backgroundColor: color.hex }}
                      >
                        {active && (
                          <Check className="absolute inset-0 m-auto h-4 w-4 text-white mix-blend-difference" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <Separator />

            <div>
              <h3 className="mb-2">Description</h3>
              <p className="text-muted-foreground leading-relaxed">
                {product.description || 'No description available.'}
              </p>
            </div>

            <Separator />

            {/* Features */}
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Shield className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="font-medium">Quality Guaranteed</p>
                  <p className="text-sm text-muted-foreground">
                    Premium products from trusted brands
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Truck className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="font-medium">Countrywide Delivery</p>
                  <p className="text-sm text-muted-foreground">
                    1-2 business days within Nairobi, countrywide at a cost, or free pickup in Nairobi CBD
                  </p>
                </div>
              </div>
            </div>

            <Separator />

            {/* Action Buttons */}
            <div className="space-y-3">
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button
                  size="lg"
                  className="w-full relative overflow-hidden group shadow-lg"
                  style={{
                    background: 'linear-gradient(135deg, #ec4899 0%, #f472b6 100%)',
                  }}
                  onClick={() => {
                    const chosen = chosenProduct();
                    if (chosen && onCheckout) {
                      onCheckout(chosen);
                    }
                  }}
                  disabled={soldOut}
                >
                  {/* Shimmer Effect */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                    animate={{
                      x: ['-100%', '100%']
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      repeatDelay: 1
                    }}
                  />
                  <CreditCard className="h-5 w-5 mr-2 relative z-10" />
                  <span className="relative z-10">
                    {soldOut ? 'Out of Stock' : 'Buy Now - Checkout'}
                  </span>
                </Button>
              </motion.div>

              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full border-2 border-primary/50 hover:bg-primary/10"
                  onClick={() => {
                    const chosen = chosenProduct();
                    if (chosen) onAddToCart(chosen);
                  }}
                  disabled={soldOut}
                >
                  <ShoppingCart className="h-5 w-5 mr-2" />
                  Add to Cart
                </Button>
              </motion.div>
            </div>

            <DiscreetPromise compact />

            <Separator />

            {/* Contact Information Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Sparkles className="h-5 w-5 text-primary" />
                    <h4 className="text-primary">Contact Information</h4>
                  </div>
                  <div className="space-y-4">
                    {/* WhatsApp */}
                    <motion.a
                      href="https://wa.me/254112327141"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 rounded-lg bg-background/50 hover:bg-background transition-all group"
                      whileHover={{ x: 5 }}
                    >
                      <div className="relative">
                        <MessageCircle className="h-5 w-5 text-primary" />
                        <motion.div
                          className="absolute inset-0 bg-primary/20 rounded-full blur-md"
                          animate={{
                            scale: [1, 1.3, 1],
                            opacity: [0.5, 0.8, 0.5]
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity
                          }}
                        />
                      </div>
                      <div>
                        <p className="text-sm">WhatsApp</p>
                        <p className="text-xs text-muted-foreground">+254 112 327 141</p>
                      </div>
                    </motion.a>

                    {/* Email */}
                    <motion.a
                      href="mailto:hello@sensualkenya.co.ke"
                      className="flex items-center gap-3 p-3 rounded-lg bg-background/50 hover:bg-background transition-all group"
                      whileHover={{ x: 5 }}
                    >
                      <div className="relative">
                        <Mail className="h-5 w-5 text-primary" />
                        <motion.div
                          className="absolute inset-0 bg-primary/20 rounded-full blur-md"
                          animate={{
                            scale: [1, 1.3, 1],
                            opacity: [0.5, 0.8, 0.5]
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            delay: 0.5
                          }}
                        />
                      </div>
                      <div>
                        <p className="text-sm">Email</p>
                        <p className="text-xs text-muted-foreground">hello@sensualkenya.co.ke</p>
                      </div>
                    </motion.a>

                    {/* Phone */}
                    <motion.a
                      href="tel:+254112327141"
                      className="flex items-center gap-3 p-3 rounded-lg bg-background/50 hover:bg-background transition-all group"
                      whileHover={{ x: 5 }}
                    >
                      <div className="relative">
                        <Phone className="h-5 w-5 text-primary" />
                        <motion.div
                          className="absolute inset-0 bg-primary/20 rounded-full blur-md"
                          animate={{
                            scale: [1, 1.3, 1],
                            opacity: [0.5, 0.8, 0.5]
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            delay: 1
                          }}
                        />
                      </div>
                      <div>
                        <p className="text-sm">Phone</p>
                        <p className="text-xs text-muted-foreground">+254 112 327 141</p>
                      </div>
                    </motion.a>

                    {/* Location */}
                    <motion.div
                      className="flex items-center gap-3 p-3 rounded-lg bg-background/50"
                      whileHover={{ x: 5 }}
                    >
                      <div className="relative">
                        <MapPin className="h-5 w-5 text-primary" />
                        <motion.div
                          className="absolute inset-0 bg-primary/20 rounded-full blur-md"
                          animate={{
                            scale: [1, 1.3, 1],
                            opacity: [0.5, 0.8, 0.5]
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            delay: 1.5
                          }}
                        />
                      </div>
                      <div>
                        <p className="text-sm">Pickup Location</p>
                        <p className="text-xs text-muted-foreground">{STORE.pickupLocation}, {STORE.city}</p>
                        <p className="text-xs text-primary">{STORE.deliveryNote}</p>
                      </div>
                    </motion.div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>

        <ProductReviews
          productId={product.id ?? productId}
          customer={customer ?? null}
          onShowAuth={onShowAuth ?? (() => {})}
          onSummary={setReviewSummary}
        />

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div>
            <h2 className="mb-6">You May Also Like</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {relatedProducts.map((related) => (
                <Card
                  key={related.id}
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => {
                    setCurrentId(related.id);
                    window.scrollTo(0, 0);
                  }}
                >
                  <CardContent className="p-0">
                    <div className="aspect-square overflow-hidden rounded-t-lg">
                      <ImageWithFallback
                        src={related.image}
                        fallbackSrc={productArt(related)}
                        alt={related.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform"
                      />
                    </div>
                    <div className="p-3">
                      <h4 className="text-sm line-clamp-1 mb-1">{related.name}</h4>
                      <p className="text-primary text-sm">
                        KSh {related.price.toLocaleString()}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
