import { ShoppingBag, ArrowUpRight } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { productArt } from '../config/images';
import { productColors, type ProductColor } from '../lib/product';

interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  image?: string;
  description?: string;
  inStock?: boolean;
  colors?: ProductColor[];
}

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onViewProduct?: (productId: string) => void;
}

export function ProductCard({ product, onAddToCart, onViewProduct }: ProductCardProps) {
  const soldOut = product.inStock === false;
  const colors = productColors(product);
  const needsColour = colors.length > 0;

  return (
    <article className="group flex h-full flex-col">
      <button
        type="button"
        onClick={() => onViewProduct?.(product.id)}
        aria-label={`View ${product.name}`}
        className="relative block aspect-[4/5] w-full overflow-hidden rounded-xl bg-muted ring-1 ring-border transition-shadow duration-300 group-hover:shadow-[0_18px_40px_-18px_rgba(181,46,98,0.55)]"
      >
        <ImageWithFallback
          src={product.image}
          fallbackSrc={productArt(product)}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
        />
        {soldOut && (
          <span className="absolute left-3 top-3 rounded-full bg-black/75 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur">
            Sold out
          </span>
        )}
        <span className="absolute right-3 top-3 flex h-9 w-9 translate-y-1 items-center justify-center rounded-full bg-white/90 text-neutral-900 opacity-0 shadow-md backdrop-blur transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </button>

      <div className="flex flex-1 flex-col pt-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">{product.category}</p>
        <button
          type="button"
          onClick={() => onViewProduct?.(product.id)}
          className="mt-1 text-left text-sm font-medium leading-snug text-foreground line-clamp-2 hover:text-primary sm:text-[15px]"
        >
          {product.name}
        </button>
        {needsColour && (
          <div className="mt-2 flex items-center gap-1.5" aria-label={`${colors.length} colours`}>
            {colors.slice(0, 5).map((color) => (
              <span
                key={color.name}
                title={color.name}
                className="h-3.5 w-3.5 rounded-full border border-black/15 dark:border-white/40"
                style={{ backgroundColor: color.hex }}
              />
            ))}
            {colors.length > 5 && <span className="text-xs text-muted-foreground">+{colors.length - 5}</span>}
          </div>
        )}
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <p className="text-base font-semibold text-foreground">KSh {Number(product.price).toLocaleString()}</p>
          <button
            type="button"
            onClick={() => (needsColour ? onViewProduct?.(product.id) : onAddToCart(product))}
            disabled={soldOut}
            aria-label={needsColour ? `Choose a colour for ${product.name}` : `Add ${product.name} to cart`}
            className="flex h-9 items-center gap-1.5 rounded-full bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-sm transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{soldOut ? 'Sold out' : needsColour ? 'Choose' : 'Add'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
