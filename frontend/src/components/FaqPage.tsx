import { useEffect } from 'react';
import { MessageCircle, Store } from 'lucide-react';
import { ABOUT, FAQ, WHATSAPP_DISPLAY, faqStructuredData } from '../content/faq';
import { RIDER_RATES } from '../config/riderRates';
import { setStructuredData } from '../lib/seo';
import { DiscreetPromise } from './DiscreetPromise';

export function FaqPage({ onNavigate }: { onNavigate: (section: string) => void }) {
  useEffect(() => {
    setStructuredData('faq', faqStructuredData());
    return () => setStructuredData('faq', null);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-3xl px-4 py-14">
        <div className="mb-10 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
            <Store className="h-7 w-7 text-primary" />
          </div>
          <h1 className="mb-3 text-3xl md:text-4xl">About Sensual Kenya</h1>
          <div className="space-y-3 text-muted-foreground">
            {ABOUT.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </div>

        <h2 className="mb-5 text-2xl font-semibold">Frequently asked questions</h2>
        <div className="divide-y rounded-2xl border">
          {FAQ.map((item) => (
            <section key={item.question} className="p-5">
              <h3 className="mb-2 font-semibold">{item.question}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{item.answer}</p>
            </section>
          ))}
        </div>

        <h2 id="rider-prices" className="mb-2 mt-10 text-2xl font-semibold">Bike rider delivery prices</h2>
        <p className="mb-5 text-sm text-muted-foreground">
          Choose Bike rider delivery at checkout and pick your area. You pay the rider on arrival.
        </p>
        <div className="divide-y overflow-hidden rounded-2xl border">
          {RIDER_RATES.map((rate) => (
            <div key={rate.fee} className="flex gap-4 p-4 text-sm">
              <span className="w-24 shrink-0 font-semibold tabular-nums text-primary">KSh {rate.fee.toLocaleString()}</span>
              <span className="text-muted-foreground">{rate.areas.join(', ')}</span>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <DiscreetPromise />
        </div>

        <div className="mt-10 flex flex-col items-center gap-3 text-center">
          <p className="text-muted-foreground">Still have a question?</p>
          <a
            href="https://wa.me/254112327141"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:brightness-110"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp {WHATSAPP_DISPLAY}
          </a>
          <button onClick={() => onNavigate('main-store')} className="text-sm text-primary underline-offset-2 hover:underline">
            Browse the shop
          </button>
        </div>
      </div>
    </div>
  );
}
