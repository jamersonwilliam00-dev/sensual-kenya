import { STORE } from './payment';

// Delivery choices in the cart and at checkout, in groups. Change prices and wording here.
//   order: how the choice reads in the WhatsApp order
//   needsAddress: ask where to deliver

export interface DeliveryGroup {
  id: string;
  title: string;
  note?: string;
}

export interface DeliveryOption {
  id: string;
  group: string;
  label: string;
  order: string;
  charge: number;
  needsAddress: boolean;
  /** Shown as "from KSh …" because the final price is agreed with the rider */
  from?: boolean;
}

export const DELIVERY_GROUPS: DeliveryGroup[] = [
  { id: 'collect', title: 'Pick it up yourself' },
  { id: 'rider', title: 'Motorbike rider in Nairobi', note: 'Distance from the CBD. You pay the rider when it arrives.' },
  { id: 'parcel', title: 'Send it as a parcel', note: 'Delivery is paid with your order, before we send it.' },
];

export const DELIVERY_OPTIONS: DeliveryOption[] = [
  {
    id: 'pickup',
    group: 'collect',
    label: `Our shop: ${STORE.pickupLocation}`,
    order: 'Pick up at the shop',
    charge: 0,
    needsAddress: false,
  },
  { id: 'rider-9', group: 'rider', label: 'Under 10 km', order: 'Rider, under 10 km', charge: 400, needsAddress: true },
  { id: 'rider-20', group: 'rider', label: '10 to 20 km', order: 'Rider, 10 to 20 km', charge: 500, needsAddress: true },
  {
    id: 'rider-far',
    group: 'rider',
    label: 'Over 20 km (we agree the price with you)',
    order: 'Rider, over 20 km',
    charge: 800,
    from: true,
    needsAddress: true,
  },
  {
    id: 'shuttle-nairobi',
    group: 'parcel',
    label: 'Shuttle within Nairobi and nearby',
    order: 'Shuttle parcel, Nairobi',
    charge: 350,
    needsAddress: true,
  },
  {
    id: 'countrywide',
    group: 'parcel',
    label: 'Courier or shuttle to any other town',
    order: 'Parcel outside Nairobi',
    charge: 500,
    needsAddress: true,
  },
];

export const formatCharge = (option: Pick<DeliveryOption, 'charge' | 'from'>) =>
  option.charge === 0 ? 'Free' : `${option.from ? 'from ' : ''}KSh ${option.charge.toLocaleString()}`;
