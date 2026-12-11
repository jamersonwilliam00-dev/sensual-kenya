// Single source of truth for how customers pay. Change it here and every page follows.
export const PAYMENT = {
  method: 'M-Pesa Pochi la Biashara or Send Money',
  number: '0718880567',
  // Plain-text version for WhatsApp order messages
  summary: 'M-Pesa Pochi la Biashara or Send Money: 0718880567',
  // Shown under the M-Pesa number
  confirm: 'Payment is confirmed on WhatsApp. Send us your M-Pesa message after paying.',
};

// Shop details shown across the site
export const STORE = {
  pickupLocation: 'Dynamic Mall 5th Floor ML212 (Kikwetu)',
  city: 'Nairobi CBD',
  deliveryNote: 'Delivery guaranteed countrywide at a cost',
  welcome: 'You are all welcome!',
};

// When the shop is open and orders are handled. WhatsApp is answered any time.
export const HOURS = {
  days: [
    { day: 'Monday – Friday', hours: '8 AM – CLOSE_TBC' },
    { day: 'Saturday', hours: '9 AM – 4 PM' },
    { day: 'Sunday', hours: 'Closed' },
  ],
  // One line, e.g. for the footer and the FAQ
  summary: 'Mon–Fri 8 AM – CLOSE_TBC, Sat 9 AM – 4 PM, Sun closed',
  whatsapp: 'WhatsApp answered 24/7. Orders are handled during shop hours.',
};
