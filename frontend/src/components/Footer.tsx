import { BrandLogo } from './BrandLogo';
import {
  ArrowRight,
  ArrowUp,
  Clock,
  Heart,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  ShieldCheck,
  Truck,
  Wallet,
} from 'lucide-react';
import { HOURS, PAYMENT, STORE } from '../config/payment';

const WHATSAPP = 'https://wa.me/254112327141';
const MAP = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Dynamic Mall, Nairobi CBD')}`;

const PERKS = [
  { icon: Package, title: 'Discreet packaging', text: 'Plain packaging for privacy' },
  { icon: Truck, title: 'Countrywide delivery', text: 'Rates by location' },
  { icon: Wallet, title: 'Pay with M-Pesa', text: PAYMENT.number },
  { icon: ShieldCheck, title: 'Adults 18+ only', text: 'Retail, personal use' },
];

const SHOP = [
  { label: 'Adult Toys', section: 'main-store' },
  { label: 'Lingerie & Pajamas', section: 'lingerie-store' },
  { label: 'For Couples', section: 'main-store?category=Couples' },
  { label: 'Journal & Gossip', section: 'blog' },
  { label: 'About & FAQ', section: 'faq' },
  { label: 'My Cart', section: 'cart' },
];

interface FooterProps {
  onNavigate: (section: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mt-20 border-t border-primary/15 bg-card">
      {/* Why shop with us */}
      <div className="bg-gradient-to-r from-pink-600 via-primary to-rose-500 text-white">
        <div className="container mx-auto grid grid-cols-2 gap-4 px-4 py-6 md:grid-cols-4">
          {PERKS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-center gap-3">
              <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/30">
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold leading-tight">{title}</p>
                <p className="text-xs text-white/80">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="container mx-auto px-4 py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          {/* Brand */}
          <div>
            <div className="mb-4">
              <BrandLogo className="h-14" />
              <p className="mt-2 text-xs uppercase tracking-widest text-muted-foreground">Adult retail store</p>
            </div>
            <p className="mb-5 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Kenya's trusted shop for intimate wellness, adult toys and lingerie. Real advice, honest
              prices and delivery that stays private.
            </p>
            <a
              href={WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:brightness-110"
            >
              <MessageCircle className="h-4 w-4" />
              Chat with us on WhatsApp
            </a>
          </div>

          {/* Shop */}
          <nav aria-label="Shop">
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider">Shop</h4>
            <ul className="space-y-2.5">
              {SHOP.map((link) => (
                <li key={link.label}>
                  <button
                    onClick={() => onNavigate(link.section)}
                    className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {link.label}
                    <ArrowRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Help */}
          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider">Help</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>
                <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-primary">
                  <Phone className="h-4 w-4 text-primary" />
                  +254 112 327 141
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>
                  {HOURS.days.map((d) => (
                    <span key={d.day} className="block">
                      {d.day.replace('Monday – Friday', 'Mon–Fri').replace('Saturday', 'Sat').replace('Sunday', 'Sun')}: {d.hours}
                    </span>
                  ))}
                  <span className="mt-1 block text-xs">WhatsApp answered 24/7</span>
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-primary" />
                M-Pesa: <span className="font-semibold text-foreground">{PAYMENT.number}</span>
              </li>
              <li>
                <button onClick={() => onNavigate('contact')} className="flex items-center gap-2 hover:text-primary">
                  <MessageCircle className="h-4 w-4 text-primary" />
                  Contact form
                </button>
              </li>
            </ul>
          </div>

          {/* Visit */}
          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider">Visit us</h4>
            <a
              href={MAP}
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-xl border border-primary/20 bg-primary/5 p-4 transition hover:border-primary/40"
            >
              <p className="flex items-start gap-2 text-sm">
                <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                <span>
                  <span className="font-semibold">{STORE.pickupLocation}</span>
                  <br />
                  <span className="text-muted-foreground">{STORE.city}</span>
                </span>
              </p>
              <p className="mt-2 text-xs font-medium text-primary">Open in Google Maps →</p>
            </a>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              {STORE.deliveryNote}. {STORE.welcome}
            </p>
          </div>
        </div>

        {/* 18+ disclaimer */}
        <div className="mt-12 flex flex-col gap-4 rounded-2xl border border-primary/25 bg-primary/5 p-5 sm:flex-row sm:items-center">
          <span className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground shadow-md">
            18+
          </span>
          <div className="text-xs leading-relaxed text-muted-foreground">
            <p className="mb-1 text-sm font-semibold text-foreground">Adults only disclaimer</p>
            Sensual Kenya is a retail store selling adult products and lingerie to customers aged 18
            and over only. By using this website or buying from us you confirm that you are at least 18
            years old. Products are for adult personal use, are not medical devices and should be used
            as directed. Articles on this site are for general information and are not medical advice.
          </div>
        </div>
      </div>

      <div className="border-t border-primary/10">
        <div className="container mx-auto flex flex-col items-center justify-between gap-3 px-4 py-5 pb-20 text-xs text-muted-foreground sm:flex-row sm:pb-5 sm:pr-24">
          <p>
            © {new Date().getFullYear()} Sensual Kenya. All rights reserved. ·{' '}
            <button onClick={() => onNavigate('privacy')} className="underline-offset-2 hover:text-primary hover:underline">
              Privacy Policy
            </button>
          </p>
          <p className="flex items-center gap-1">
            Made with <Heart className="h-3 w-3 fill-primary text-primary" /> in Kenya
          </p>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-1 rounded-full border border-primary/30 px-3 py-1 hover:bg-primary/10 hover:text-primary"
          >
            <ArrowUp className="h-3 w-3" /> Back to top
          </button>
        </div>
      </div>
    </footer>
  );
}
