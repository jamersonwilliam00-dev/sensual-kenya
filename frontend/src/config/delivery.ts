import { STORE } from './payment';

// Delivery choices shown in the cart and at checkout. Change prices and wording here.
//   needsAddress: ask where to deliver
export interface DeliveryOption {
  id: string;
  label: string;
  detail: string;
  charge: number;
  needsAddress: boolean;
  /** Shown as "from KSh …" because the final price is agreed with the rider */
  from?: boolean;
}

export const DELIVERY_OPTIONS: DeliveryOption[] = [
  {
    id: 'pickup',
    label: 'Collect from our shop',
    detail: `${STORE.pickupLocation}, ${STORE.city}`,
    charge: 0,
    needsAddress: false,
  },
  {
    id: 'rider-9',
    label: 'Rider in Nairobi, up to 9 km',
    detail: 'From the CBD · pay the rider on arrival',
    charge: 400,
    needsAddress: true,
  },
  {
    id: 'rider-20',
    label: 'Rider in Nairobi, 10–20 km',
    detail: 'Pay the rider on arrival',
    charge: 500,
    needsAddress: true,
  },
  {
    id: 'rider-far',
    label: 'Rider, over 20 km',
    detail: 'Price confirmed with the rider · pay on arrival',
    charge: 800,
    from: true,
    needsAddress: true,
  },
  {
    id: 'shuttle-nairobi',
    label: 'Shuttle parcel, Nairobi area',
    detail: 'Collect at the shuttle office · pay before dispatch',
    charge: 350,
    needsAddress: true,
  },
  {
    id: 'countrywide',
    label: 'Parcel outside Nairobi',
    detail: 'Courier or shuttle to your town · pay before dispatch',
    charge: 500,
    needsAddress: true,
  },
];

export const formatCharge = (option: Pick<DeliveryOption, 'charge' | 'from'>) =>
  option.charge === 0 ? 'Free' : `${option.from ? 'From ' : ''}KSh ${option.charge.toLocaleString()}`;
