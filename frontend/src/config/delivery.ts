import { STORE } from './payment';

// Delivery choices in the cart and at checkout. Change prices and wording here.
//   note: small line under the choice
//   order: how the choice reads in the WhatsApp order
//   needsAddress: ask where to deliver

export interface DeliveryOption {
  id: string;
  label: string;
  note: string;
  order: string;
  charge: number;
  needsAddress: boolean;
  /** Shown as "from KSh …" because the final price is agreed with the rider */
  from?: boolean;
}

export const DELIVERY_OPTIONS: DeliveryOption[] = [
  {
    id: 'pickup',
    label: 'Pick up at our shop',
    note: `${STORE.pickupLocation}, ${STORE.city}`,
    order: 'Pick up at the shop',
    charge: 0,
    needsAddress: false,
  },
  {
    id: 'cbd',
    label: 'Drop-off within Nairobi CBD',
    note: 'Anywhere in town',
    order: 'CBD drop-off',
    charge: 100,
    needsAddress: true,
  },
  {
    id: 'rider-9',
    label: 'Rider, Nairobi (under 10 km)',
    note: 'Pay the rider on arrival',
    order: 'Rider, under 10 km',
    charge: 400,
    needsAddress: true,
  },
  {
    id: 'rider-20',
    label: 'Rider, Nairobi (10–20 km)',
    note: 'Pay the rider on arrival',
    order: 'Rider, 10–20 km',
    charge: 500,
    needsAddress: true,
  },
  {
    id: 'rider-far',
    label: 'Rider, over 20 km',
    note: 'Final price agreed with the rider',
    order: 'Rider, over 20 km',
    charge: 800,
    from: true,
    needsAddress: true,
  },
  {
    id: 'shuttle-nairobi',
    label: 'Shuttle parcel, Nairobi area',
    note: 'Pay before we send it',
    order: 'Shuttle parcel, Nairobi',
    charge: 350,
    needsAddress: true,
  },
  {
    id: 'countrywide',
    label: 'Parcel to other towns',
    note: 'Courier or shuttle · pay before we send it',
    order: 'Parcel outside Nairobi',
    charge: 500,
    needsAddress: true,
  },
];

export const formatCharge = (option: Pick<DeliveryOption, 'charge' | 'from'>) =>
  option.charge === 0 ? 'Free' : `${option.from ? 'from ' : ''}KSh ${option.charge.toLocaleString()}`;
