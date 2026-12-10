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
