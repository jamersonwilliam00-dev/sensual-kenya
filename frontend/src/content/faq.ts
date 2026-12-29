/**
 * About Sensual Kenya and the questions customers ask most. Shown on /faq and
 * read by search engines (FAQ structured data and the copy of the page made
 * when the site is built). Every answer comes from the shop's own details in
 * config/, so changing a price or the M-Pesa number there updates this too.
 */
import { DELIVERY_OPTIONS, formatCharge } from '../config/delivery';
import { RIDER_MAX, RIDER_MIN, riderFee } from '../config/riderRates';
import { HOURS, PAYMENT, STORE } from '../config/payment';

export const WHATSAPP_DISPLAY = '+254 112 327 141';

export const ABOUT = [
  `Sensual Kenya is an adult retail store selling adult toys, lingerie and intimate wellness products to adults aged 18 and over. Our shop is at ${STORE.pickupLocation}, ${STORE.city}, and we deliver across Kenya.`,
  'You can shop on sensualkenya.co.ke and send your order straight to us on WhatsApp, or visit the shop and pick it up yourself. Every order is packed in a plain parcel with nothing on the outside that shows what is inside.',
];

export interface FaqItem {
  question: string;
  answer: string;
}

const delivery = (id: string) => {
  const option = DELIVERY_OPTIONS.find((o) => o.id === id);
  return option ? formatCharge(option) : '';
};

export const FAQ: FaqItem[] = [
  {
    question: 'What is Sensual Kenya?',
    answer: `Sensual Kenya is an adult store in Nairobi selling adult toys, lingerie and intimate wellness products online at sensualkenya.co.ke and at our shop in ${STORE.city}. We only sell to adults aged 18 and over.`,
  },
  {
    question: 'Where is the Sensual Kenya shop?',
    answer: `Our shop is at ${STORE.pickupLocation}, ${STORE.city}, Kenya. You can pick up your order there for free.`,
  },
  {
    question: 'Do you deliver countrywide?',
    answer: `Yes. We deliver anywhere in Kenya. Parcels to towns outside Nairobi go by courier or shuttle for ${delivery('countrywide')}, paid before we send it.`,
  },
  {
    question: 'How much is delivery in Nairobi?',
    answer: `Pickup at the shop is free. Drop-off within Nairobi CBD is ${delivery('cbd')}. A bike rider costs KSh ${RIDER_MIN.toLocaleString()} to KSh ${RIDER_MAX.toLocaleString()} depending on your area, for example KSh ${riderFee('Kilimani')?.toLocaleString()} to Kilimani or Westlands, paid to the rider on arrival. Choose your area at checkout to see the price. A shuttle parcel within the Nairobi area is ${delivery('shuttle-nairobi')}.`,
  },
  {
    question: 'How do I pay?',
    answer: `Pay with ${PAYMENT.method} to ${PAYMENT.number}. ${PAYMENT.confirm}`,
  },
  {
    question: 'How do I order?',
    answer: `Add the products you want to your cart, choose delivery and send the order. It opens WhatsApp with your order ready to send to us on ${WHATSAPP_DISPLAY}. You can also message us on WhatsApp directly.`,
  },
  {
    question: 'Is the packaging discreet?',
    answer: 'Yes. Every order comes in a plain, unmarked parcel with no product names, pictures or shop logo on the outside, so nobody can tell what is inside.',
  },
  {
    question: 'Will my M-Pesa message show what I bought?',
    answer: 'No. M-Pesa only shows the amount and the name on our number, never what you bought.',
  },
  {
    question: 'Do I have to be 18 to buy?',
    answer: 'Yes. Sensual Kenya sells only to adults aged 18 and over.',
  },
  {
    question: 'Can I return or exchange a product?',
    answer: `No. We do not accept returns, refunds or exchanges. Every product is checked for quality before it is sent. If you have a question about a product, message us on WhatsApp at ${WHATSAPP_DISPLAY} before you order.`,
  },
  {
    question: 'What are your opening hours?',
    answer: `The shop is open ${HOURS.summary}. ${HOURS.whatsapp}`,
  },
  {
    question: 'How do I contact Sensual Kenya?',
    answer: `Message or call us on WhatsApp at ${WHATSAPP_DISPLAY}, or visit the shop at ${STORE.pickupLocation}, ${STORE.city}.`,
  },
];

/** FAQ structured data for search engines. */
export function faqStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}
