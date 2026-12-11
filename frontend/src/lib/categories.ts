/**
 * The shop shows five simple categories. Products keep whatever detailed category the admin
 * gave them ("Vibrators", "BDSM KITS ", "Adult Games"...); this decides which of the five
 * each one belongs to. Unknown categories fall under Adult Toys.
 */
export const SHOP_GROUPS = ['Adult Toys', 'BDSM', 'Games', 'Lingerie', 'Lubes and Condoms'] as const;
export type ShopGroup = (typeof SHOP_GROUPS)[number];

export function groupOf(category: string | undefined, store?: string): ShopGroup {
  // Everything in the lingerie store is lingerie
  if (store === 'lingerie') return 'Lingerie';
  const name = (category ?? '').trim().toLowerCase();
  if (/bdsm|bondage|restraint|cuff|toy sets?$/.test(name)) return 'BDSM';
  if (/game/.test(name)) return 'Games';
  if (/lingerie|pajama|pyjama|sleepwear|stocking|fishnet|hosiery|corset|babydoll|bodysuit|robe/.test(name)) return 'Lingerie';
  if (/lube|lubricant|condom|vitality|wellness|massage oil/.test(name)) return 'Lubes and Condoms';
  return 'Adult Toys';
}

/** Matches a category name from a link (old or new) to one of the five, or null. */
export function groupFromLink(category: string | undefined | null, store?: string): ShopGroup | null {
  if (!category) return null;
  const exact = SHOP_GROUPS.find((group) => group.toLowerCase() === category.trim().toLowerCase());
  return exact ?? groupOf(category, store);
}
