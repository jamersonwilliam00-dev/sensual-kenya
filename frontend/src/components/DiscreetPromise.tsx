import { STORE } from '../config/payment';
import { EyeOff, LockKeyhole, MapPin, MessageCircle, Package } from 'lucide-react';

const POINTS = [
  {
    icon: Package,
    title: 'Plain, unmarked parcel',
    text: 'No product names, pictures or shop logo on the outside. Nobody can tell what is inside.',
  },
  {
    icon: EyeOff,
    title: 'Your M-Pesa message stays private',
    text: 'M-Pesa only shows the amount and the name on our number, never what you bought.',
  },
  {
    icon: MapPin,
    title: 'Collect it yourself if you prefer',
    text: `Free pickup from our shop (${STORE.pickupLocation}) instead of a delivery to home or work.`,
  },
  {
    icon: MessageCircle,
    title: 'You order straight with us',
    text: 'Your order goes to our own WhatsApp. We only use your details to deliver it.',
  },
];

/** Answers the privacy worries that stop people ordering. Shown on product and cart pages. */
export function DiscreetPromise({ compact = false }: { compact?: boolean }) {
  return (
    <section
      aria-labelledby="discreet-title"
      className="rounded-2xl border border-primary/20 bg-gradient-to-br from-pink-50 to-rose-50/40 p-5 dark:from-pink-950/30 dark:to-transparent"
    >
      <h3 id="discreet-title" className="mb-4 flex items-center gap-2 font-semibold">
        <LockKeyhole className="h-5 w-5 text-primary" />
        100% discreet and private
      </h3>
      <ul className={compact ? 'space-y-3' : 'grid gap-4 sm:grid-cols-2'}>
        {POINTS.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-start gap-3">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
              <Icon className="h-4 w-4 text-primary" />
            </span>
            <span>
              <span className="block text-sm font-medium">{title}</span>
              <span className="block text-sm text-muted-foreground">{text}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-muted-foreground">
        Read how we handle your details in our{' '}
        <a href="/privacy" className="text-primary underline">
          Privacy Policy
        </a>
        .
      </p>
    </section>
  );
}
