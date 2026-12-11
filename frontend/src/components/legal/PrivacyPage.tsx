import { ShieldCheck } from 'lucide-react';
import { STORE, PAYMENT } from '../../config/payment';

const UPDATED = '11 December 2026';
const WHATSAPP = '+254 112 327 141';

const SECTIONS: { title: string; body: (string | string[])[] }[] = [
  {
    title: 'Who we are',
    body: [
      `Sensual Kenya is a retail store for adult products and lingerie, based at ${STORE.pickupLocation}, ${STORE.city}, Kenya. This policy explains what personal information we collect through sensualkenya.co.ke, why, and the choices you have. Questions: WhatsApp ${WHATSAPP}.`,
    ],
  },
  {
    title: 'What we collect',
    body: [
      [
        'Account details: your name, email address, optional phone number and usual delivery area, and a record that you confirmed you are 18 or older.',
        'If you sign in with Google: your name and email address from your Google account. We do not receive your Google password or access your other Google data.',
        'Orders: the items, prices, delivery area and contact details you enter when you send an order to us on WhatsApp, with an order reference.',
        'Messages you send us on WhatsApp, which are handled by WhatsApp under its own privacy policy.',
        'Reviews you write: your star rating, comment, the name or initials you choose to show and an optional town. Only those are shown publicly, after we approve them; your email and account are never shown. Deleting your account deletes your reviews.',
        'Basic, anonymous usage counts (such as page and product views) to understand what is popular. These are not linked to your name.',
        'Choices saved on your own device: your cart, theme, saved stories and that you confirmed your age.',
      ],
    ],
  },
  {
    title: 'How we use it',
    body: [
      [
        'To process, deliver and support your orders.',
        'To run your account, including showing your order history and letting you change your details.',
        'To contact you about your order or account.',
        'To keep the site secure and prevent misuse, including sales to anyone under 18.',
      ],
      'We do not sell your personal information, and we do not use it for advertising.',
    ],
  },
  {
    title: 'Who we share it with',
    body: [
      [
        'Supabase, which hosts our website database and logins.',
        'Vercel, which hosts the website.',
        'Google, only if you choose to sign in with Google.',
        'WhatsApp, when you send us an order or message.',
        'Delivery partners, who receive only what they need to deliver your parcel (name, phone and delivery location).',
        `M-Pesa (Safaricom), when you pay to ${PAYMENT.number}.`,
      ],
      'We may also share information if the law requires it.',
    ],
  },
  {
    title: 'Discreet by design',
    body: [
      'Parcels are packed plainly, and we only use your details to complete your order. We do not share what you buy with anyone except as listed above.',
    ],
  },
  {
    title: 'How long we keep it',
    body: [
      'We keep your account until you delete it. Order records are kept for our accounting and tax records; when you delete your account, they are unlinked from it and your email is removed from them.',
    ],
  },
  {
    title: 'Your rights',
    body: [
      'Under the Kenya Data Protection Act, 2019 you can ask to see, correct or delete your personal information, or object to how we use it. From your account page you can download your data, change your details and delete your account at any time. For anything else, message us on WhatsApp.',
    ],
  },
  {
    title: 'Age restriction',
    body: ['This website and our products are for adults aged 18 and over only. We do not knowingly collect information from anyone under 18.'],
  },
  {
    title: 'Changes',
    body: ['If we change this policy, we will update it on this page and change the date below.'],
  },
];

export function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-3xl px-4 py-14">
        <div className="mb-10 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
            <ShieldCheck className="h-7 w-7 text-primary" />
          </div>
          <h1 className="mb-2 text-3xl md:text-4xl">Privacy Policy</h1>
          <p className="text-sm text-muted-foreground">Last updated {UPDATED}</p>
        </div>

        <div className="space-y-8">
          {SECTIONS.map((section) => (
            <section key={section.title}>
              <h2 className="mb-3 text-xl font-semibold">{section.title}</h2>
              <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
                {section.body.map((part, i) =>
                  Array.isArray(part) ? (
                    <ul key={i} className="list-disc space-y-1.5 pl-5">
                      {part.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <p key={i}>{part}</p>
                  )
                )}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
