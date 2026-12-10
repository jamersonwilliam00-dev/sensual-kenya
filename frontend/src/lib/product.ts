// Shared product shape and media helpers.

export interface ProductColor {
  name: string;
  /** CSS colour for the swatch, e.g. #000000 */
  hex: string;
  /** Optional photo shown when this colour is picked */
  image?: string;
}

export interface ProductMedia {
  image?: string;
  images?: string[];
  video?: string;
  colors?: ProductColor[];
}

/** All photos of a product, main photo first, without duplicates or blanks. */
export function productImages(product: ProductMedia): string[] {
  const all = [product.image, ...(product.images ?? [])].filter(
    (src): src is string => typeof src === 'string' && src.trim() !== ''
  );
  return [...new Set(all)];
}

export function productColors(product: ProductMedia): ProductColor[] {
  return (product.colors ?? []).filter((color) => color && color.name?.trim());
}

export type VideoSource =
  | { kind: 'embed'; src: string }
  | { kind: 'file'; src: string };

/** Works out how to play a product video: YouTube, Vimeo or TikTok links embed; anything else plays as a file. */
export function videoSource(url?: string): VideoSource | null {
  if (!url || !url.trim()) return null;
  const value = url.trim();

  const youtube = value.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
  if (youtube) return { kind: 'embed', src: `https://www.youtube-nocookie.com/embed/${youtube[1]}?rel=0` };

  const vimeo = value.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return { kind: 'embed', src: `https://player.vimeo.com/video/${vimeo[1]}` };

  const tiktok = value.match(/tiktok\.com\/.*\/video\/(\d+)/);
  if (tiktok) return { kind: 'embed', src: `https://www.tiktok.com/embed/v2/${tiktok[1]}` };

  return { kind: 'file', src: value };
}

/** Cart lines are per product and colour, so the same item in two colours is two lines. */
export function cartLineId(productId: string, color?: string) {
  return color ? `${productId}::${color}` : productId;
}
