/**
 * Writes a finished copy of the main pages when the site is built, so search
 * engines get the page text on the first download instead of waiting for the
 * app to run:
 *
 *   /             home              build/index.html
 *   /adult-toys   adult toys shop   build/adult-toys/index.html
 *   /lingerie     lingerie shop     build/lingerie/index.html
 *   /faq          about and FAQ     build/faq/index.html
 *   /contact      contact           build/contact/index.html
 *   /product/x    each product      build/product/x/index.html
 *
 * Each copy has the page's own title, description and canonical link, and
 * plain text of the page inside #root. The app replaces that text as soon as
 * it starts, so visitors see the normal page. Every other address (cart,
 * checkout, account, journal) gets build/app.html, the empty shell, through
 * the rewrite in vercel.json.
 *
 * Product text comes from the shop at build time. If the shop can't be
 * reached, the product parts are left out and the build still succeeds.
 */
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { ABOUT, FAQ, WHATSAPP_DISPLAY, faqStructuredData } from '../src/content/faq';
import { DELIVERY_OPTIONS, formatCharge } from '../src/config/delivery';
import { HOURS, PAYMENT, STORE } from '../src/config/payment';
import { SHOP_GROUPS, groupOf } from '../src/lib/categories';
import { pathFor } from '../src/lib/routes';
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, SITE_NAME, SITE_URL, summary } from '../src/lib/seo';
import { fetchList } from './sitemap-plugin';

interface Product {
  id: string;
  name: string;
  price?: number;
  store?: string;
  category?: string;
  description?: string;
  inStock?: boolean;
}

interface Page {
  path: string;
  title?: string;
  description?: string;
  body: string;
  structuredData?: { id: string; data: object };
}

const esc = (value: unknown) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const price = (value?: number) => (Number(value) > 0 ? `KSh ${Number(value).toLocaleString('en-KE')}` : '');
const productPath = (p: Product) => pathFor({ section: 'product-detail', productId: p.id });
const link = (href: string, text: string) => `<a href="${esc(href)}">${esc(text)}</a>`;

const NAV = `<nav><ul>
<li>${link('/', 'Home')}</li>
<li>${link('/adult-toys', 'Adult Toys')}</li>
<li>${link('/lingerie', 'Lingerie')}</li>
<li>${link('/faq', 'About & FAQ')}</li>
<li>${link('/blog', 'Journal')}</li>
<li>${link('/contact', 'Contact')}</li>
</ul></nav>`;

const FOOTER = `<footer><p>${esc(SITE_NAME)}, ${esc(STORE.pickupLocation)}, ${esc(STORE.city)}, Kenya. WhatsApp ${esc(
  WHATSAPP_DISPLAY,
)}. M-Pesa ${esc(PAYMENT.number)}. ${esc(STORE.deliveryNote)}. Adults 18+ only.</p></footer>`;

function productList(products: Product[]) {
  return `<ul>${products
    .map((p) => `<li>${link(productPath(p), p.name)}${price(p.price) ? ` – ${esc(price(p.price))}` : ''}</li>`)
    .join('')}</ul>`;
}

const faqHtml = (items = FAQ) =>
  items.map((item) => `<h3>${esc(item.question)}</h3><p>${esc(item.answer)}</p>`).join('');

const deliveryHtml = `<ul>${DELIVERY_OPTIONS.map(
  (o) => `<li>${esc(o.label)}: ${esc(formatCharge(o))} (${esc(o.note)})</li>`,
).join('')}</ul>`;

function storePage(urlPath: string, heading: string, intro: string, products: Product[], store: string): Page {
  const sections = SHOP_GROUPS.map((group) => {
    const inGroup = products.filter((p) => groupOf(p.category, p.store) === group);
    return inGroup.length ? `<h2>${esc(group)}</h2>${productList(inGroup)}` : '';
  }).join('');
  return {
    path: urlPath,
    title: heading,
    description: `${intro} Discreet packaging and delivery across Nairobi, Mombasa and all of Kenya.`,
    body: `<h1>${esc(heading)}</h1><p>${esc(intro)}</p>${sections || `<p>${link(urlPath, `Browse the ${store} shop`)}</p>`}`,
  };
}

function pages(products: Product[]): Page[] {
  const main = products.filter((p) => p.store !== 'lingerie');
  const lingerie = products.filter((p) => p.store === 'lingerie');
  const newest = products.slice(-12).reverse();

  const list: Page[] = [
    {
      path: '/',
      body: `<h1>${esc(SITE_NAME)}: adult toys, lingerie and intimate wellness in Kenya</h1>
${ABOUT.map((text) => `<p>${esc(text)}</p>`).join('')}
<h2>Explore our collections</h2>
<ul>${SHOP_GROUPS.map((group) => `<li>${link(group === 'Lingerie' ? '/lingerie' : `/adult-toys?category=${encodeURIComponent(group)}`, group)}</li>`).join('')}</ul>
${newest.length ? `<h2>New arrivals</h2>${productList(newest)}` : ''}
<h2>Delivery across Kenya</h2>${deliveryHtml}
<h2>Questions</h2>${faqHtml(FAQ.slice(0, 5))}<p>${link('/faq', 'More questions and answers')}</p>`,
    },
    storePage(
      '/adult-toys',
      'Adult Toys Kenya',
      'Vibrators, couples toys, BDSM gear, games, lubes and condoms, all genuine and discreetly delivered.',
      main,
      'adult toys',
    ),
    storePage(
      '/lingerie',
      'Lingerie Kenya',
      'Sexy lingerie, robes, bodysuits and pajamas in sizes for every body.',
      lingerie,
      'lingerie',
    ),
    {
      path: '/faq',
      title: 'About & FAQ',
      description:
        'About Sensual Kenya: our shop at Dynamic Mall, Nairobi CBD, delivery prices across Kenya, M-Pesa payment and discreet packaging.',
      body: `<h1>About Sensual Kenya</h1>${ABOUT.map((text) => `<p>${esc(text)}</p>`).join('')}
<h2>Frequently asked questions</h2>${faqHtml()}`,
      structuredData: { id: 'faq', data: faqStructuredData() },
    },
    {
      path: '/contact',
      title: 'Contact Us',
      description: 'Talk to Sensual Kenya on WhatsApp or visit us. Friendly, private help with orders and products.',
      body: `<h1>Contact Sensual Kenya</h1>
<p>WhatsApp or call: ${esc(WHATSAPP_DISPLAY)}</p>
<p>Shop: ${esc(STORE.pickupLocation)}, ${esc(STORE.city)}, Kenya</p>
<p>Pay with ${esc(PAYMENT.method)}: ${esc(PAYMENT.number)}</p>
<h2>Opening hours</h2>
<ul>${HOURS.days.map((d) => `<li>${esc(d.day)}: ${esc(d.hours)}</li>`).join('')}</ul>
<p>${esc(HOURS.whatsapp)}</p>
<h2>Delivery</h2>${deliveryHtml}`,
    },
  ];

  for (const p of products) {
    list.push({
      path: productPath(p),
      title: p.name,
      description: summary(p.description) || `${p.name} at Sensual Kenya.`,
      body: `<h1>${esc(p.name)}</h1>
${price(p.price) ? `<p>${esc(price(p.price))}</p>` : ''}
${p.description ? `<p>${esc(p.description)}</p>` : ''}
<p>Category: ${link(p.store === 'lingerie' ? '/lingerie' : '/adult-toys', groupOf(p.category, p.store))}</p>
<p>Delivered in a plain, discreet parcel anywhere in Kenya, or pick it up free at ${esc(STORE.pickupLocation)}, ${esc(STORE.city)}. Pay with M-Pesa.</p>`,
    });
  }
  return list;
}

/** Sets a meta tag's content in the built page; the tag must already be there. */
function setMeta(html: string, key: string, value: string) {
  const pattern = new RegExp(`(<meta\\s+(?:name|property)="${key}"\\s+content=")[^"]*(")`);
  return html.replace(pattern, `$1${esc(value)}$2`);
}

function render(shell: string, page: Page) {
  const title = page.title ? `${page.title} | ${SITE_NAME}` : DEFAULT_TITLE;
  const description = page.description ? summary(page.description) : DEFAULT_DESCRIPTION;
  const url = SITE_URL + page.path;

  let html = shell.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
  for (const key of ['title', 'og:title', 'twitter:title']) html = setMeta(html, key, title);
  for (const key of ['description', 'og:description', 'twitter:description']) html = setMeta(html, key, description);
  html = setMeta(html, 'og:url', url);

  let head = `<link rel="canonical" href="${esc(url)}" />`;
  if (page.structuredData) {
    const json = JSON.stringify(page.structuredData.data).replace(/</g, '\\u003c');
    head += `\n    <script type="application/ld+json" id="ld-${page.structuredData.id}">${json}</script>`;
  }
  html = html.replace('</head>', `    ${head}\n  </head>`);

  // Plain page text, replaced by the app when it starts
  const body = `<div style="max-width:720px;margin:0 auto;padding:24px 16px;font-family:system-ui,sans-serif;line-height:1.6">${NAV}<main>${page.body}</main>${FOOTER}</div>`;
  return html.replace('<div id="root"></div>', `<div id="root">${body}</div>`);
}

export function prerender(): Plugin {
  let outDir = 'build';
  return {
    name: 'sensual-kenya-prerender',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    async writeBundle() {
      const shellFile = path.join(outDir, 'index.html');
      const shell = fs.readFileSync(shellFile, 'utf8');
      if (!shell.includes('<div id="root"></div>')) throw new Error('[prerender] #root not found in index.html');

      // The empty shell serves every address without its own copy
      fs.writeFileSync(path.join(outDir, 'app.html'), shell);

      const products = (await fetchList('/products', 'products')).filter(
        (p): p is Product => Boolean(p?.id && p?.name) && p.inStock !== false,
      );
      const list = pages(products);
      for (const page of list) {
        const file =
          page.path === '/' ? shellFile : path.join(outDir, decodeURIComponent(page.path).replace(/^\//, ''), 'index.html');
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, render(shell, page));
      }
      console.log(`[prerender] ${list.length} pages (${products.length} products from the shop)`);
    },
  };
}
