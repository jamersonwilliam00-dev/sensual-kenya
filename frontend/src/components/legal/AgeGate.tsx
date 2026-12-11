import { useState } from 'react';
import { Button } from '../ui/button';

const KEY = 'sensual-kenya-age-confirmed';

/** Shown on a visitor's first visit: the site is a retail adult store for people aged 18 and over. */
export function AgeGate() {
  const [confirmed, setConfirmed] = useState(() => {
    try {
      return localStorage.getItem(KEY) === 'yes';
    } catch {
      return false;
    }
  });

  if (confirmed) return null;

  const enter = () => {
    try {
      localStorage.setItem(KEY, 'yes');
    } catch {
      /* private browsing: just let them in for this visit */
    }
    setConfirmed(true);
  };

  const leave = () => {
    window.location.href = 'https://www.google.com';
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="age-gate-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#f5c542]/40 bg-[#0b0b0b] p-8 text-center text-white shadow-2xl">
        <img src="/brand/sk-icon.svg" alt="" width={72} height={72} className="mx-auto mb-4" />
        <p className="mb-2 inline-block rounded-full border border-[#f5c542]/60 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-[#f5c542]">
          18+ Adults only
        </p>
        <h2 id="age-gate-title" className="mb-3 text-2xl font-bold">
          Are you 18 or older?
        </h2>
        <p className="mb-6 text-sm leading-relaxed text-white/75">
          Sensual Kenya is a retail store selling adult products and lingerie to adults only. This
          website contains adult content. You must be 18 years or older to enter and to buy from us.
        </p>
        <div className="flex flex-col gap-3">
          <Button size="lg" className="w-full" onClick={enter}>
            I am 18 or older, enter
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="w-full border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"
            onClick={leave}
          >
            I am under 18, leave
          </Button>
        </div>
        <p className="mt-5 text-xs leading-relaxed text-white/50">
          By entering you confirm that you are at least 18 years old and that viewing adult products
          is legal where you are.
        </p>
      </div>
    </div>
  );
}
