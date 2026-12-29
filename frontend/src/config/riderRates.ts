// Bike rider delivery prices by area, in KSh. Used only when a customer picks "Bike rider delivery".
// To change a price, move the area to another group or edit the fee.

export interface RiderRate {
  fee: number;
  areas: string[];
}

export const RIDER_RATES: RiderRate[] = [
  { fee: 200, areas: ['Kamukunji', 'Ngara', 'Kariokor'] },
  { fee: 250, areas: ['Lower Hill', 'Valley Road', 'Lower Kileleshwa', 'Arboretum', 'Mamlaka Road', 'Serena Hotel'] },
  {
    fee: 300,
    areas: [
      'Upper Hill', 'Kileleshwa', 'Westlands', 'Nairobi West', 'Madaraka', 'Pangani', 'Allsops', 'Kilimani',
      'Langata (before Deliverance)', 'South B', 'South C', 'Parklands',
    ],
  },
  {
    fee: 350,
    areas: [
      'Upper Kileleshwa', 'Lavington', 'Kangemi', 'Roasters', 'Loresho', 'Spring Valley', 'Langata (past Deliverance)',
      'Garden City', 'Ngong Road', 'Imara Daima', 'Buruburu Phase 1', 'Buruburu Phase 2', 'Buruburu Phase 3',
    ],
  },
  {
    fee: 400,
    areas: [
      'Thome', 'Marurui', 'Kariobangi South', 'Kariobangi North', 'Donholm', 'TRM', 'Mirema Drive', 'Kayole',
      'Komarock', 'Fedha', 'Pipeline',
    ],
  },
  { fee: 450, areas: ['Kamiti Road (before Jacaranda)', 'Village Market', 'Nyayo Estate', 'Mwiki'] },
  {
    fee: 500,
    areas: [
      'Karen', 'Gachie', 'Kitisuru', 'Ruaka', 'Wangige', 'Dandora', 'Kamiti Road (past Jacaranda)', 'Kahawa Sukari',
      'Muchatha', 'Gacharage',
    ],
  },
  { fee: 600, areas: ['Muthiga', 'Syokimau', 'Utawala', 'Ndenderu', 'Njiru'] },
  { fee: 750, areas: ['Kikuyu', 'Mlolongo', 'Chokaa', 'Githunguri', 'Ngong Town'] },
  { fee: 800, areas: ['Ruiru', 'Membley', 'Kimbo', 'Ruiru Ndani', 'Gwa Kairo', 'Rainbow', 'Matangi Road'] },
  { fee: 900, areas: ['Tatu City', 'Lifestyle Heights', 'Kenyatta Road'] },
  { fee: 1200, areas: ['Juja Town'] },
];

/** The rider price for an area, or null if the area isn't on the list. */
export const riderFee = (area: string): number | null =>
  RIDER_RATES.find((rate) => rate.areas.includes(area))?.fee ?? null;

export const RIDER_MIN = Math.min(...RIDER_RATES.map((rate) => rate.fee));
export const RIDER_MAX = Math.max(...RIDER_RATES.map((rate) => rate.fee));
