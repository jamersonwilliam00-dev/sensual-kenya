import { STORE } from './payment';
import { RIDER_MIN } from './riderRates';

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
  /** The customer picks an area and pays that area's price (see riderRates.ts) */
  byArea?: boolean;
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
    id: 'rider',
    label: 'Bike rider delivery',
    note: 'Priced by your area · pay the rider on arrival',
    order: 'Bike rider',
    charge: RIDER_MIN,
    from: true,
    needsAddress: true,
    byArea: true,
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
