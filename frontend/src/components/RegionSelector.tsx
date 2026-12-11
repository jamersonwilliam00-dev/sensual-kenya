import { useEffect, useState } from 'react';
import { Check, MapPin } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { PickupMtaaniSelector } from './PickupMtaaniSelector';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { DELIVERY_GROUPS, DELIVERY_OPTIONS, formatCharge } from '../config/delivery';

// Checked once per page load: is Pickup Mtaani configured on the server?
let pickupMtaaniStatus: Promise<boolean> | null = null;
function isPickupMtaaniEnabled() {
  pickupMtaaniStatus ??= fetch(
    `https://${projectId}.supabase.co/functions/v1/make-server-afd25991/pickup-mtaani/status`,
    { headers: { Authorization: `Bearer ${publicAnonKey}` } }
  )
    .then((res) => (res.ok ? res.json() : { enabled: false }))
    .then((body) => body.enabled === true)
    .catch(() => false);
  return pickupMtaaniStatus;
}

interface RegionSelectorProps {
  /** Called with the fee and a description such as "Rider, under 10 km – Kilimani, near Yaya" ('' while the area is missing) */
  onSelect: (charge: number, region: string) => void;
  selectedRegion?: string;
}

const PICKUP_MTAANI = 'pickup-mtaani';

/** Delivery choice as a short list: tick one, then say where it is going. */
export function RegionSelector({ onSelect, selectedRegion }: RegionSelectorProps) {
  const initial = DELIVERY_OPTIONS.find((option) => selectedRegion?.startsWith(option.order));
  const [choice, setChoice] = useState<string | null>(
    selectedRegion?.startsWith('Pickup Mtaani') ? PICKUP_MTAANI : initial?.id ?? null
  );
  const [address, setAddress] = useState(
    initial && selectedRegion ? selectedRegion.slice(initial.order.length).replace(/^ – /, '') : ''
  );
  const [pickupMtaaniEnabled, setPickupMtaaniEnabled] = useState(false);

  useEffect(() => {
    let active = true;
    isPickupMtaaniEnabled().then((enabled) => {
      if (active) setPickupMtaaniEnabled(enabled);
    });
    return () => {
      active = false;
    };
  }, []);

  const selected = DELIVERY_OPTIONS.find((option) => option.id === choice) ?? null;

  // Tell the page once the choice is complete (deliveries also need a place)
  useEffect(() => {
    if (!selected) return;
    const place = address.trim();
    if (!selected.needsAddress) onSelect(selected.charge, selected.order);
    else if (place.length >= 3) onSelect(selected.charge, `${selected.order} – ${place}`);
    else onSelect(selected.charge, '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [choice, address]);

  const row = (id: string, label: string, price: string) => {
    const active = choice === id;
    return (
      <li key={id}>
        <button
          type="button"
          role="radio"
          aria-checked={active}
          onClick={() => setChoice(id)}
          className={`flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm transition ${
            active ? 'bg-primary/10 font-medium' : 'hover:bg-muted/50'
          }`}
        >
          <span
            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
              active ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground/40'
            }`}
          >
            {active && <Check className="h-3 w-3" strokeWidth={3} />}
          </span>
          <span className="min-w-0 flex-1 leading-snug">{label}</span>
          <span className={`shrink-0 tabular-nums ${price === 'Free' ? 'font-semibold text-emerald-600 dark:text-emerald-400' : ''}`}>
            {price}
          </span>
        </button>
      </li>
    );
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Delivery
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div role="radiogroup" aria-label="Delivery option" className="space-y-4">
          {DELIVERY_GROUPS.map((group) => (
            <div key={group.id}>
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">{group.title}</p>
              {group.note && <p className="text-xs text-muted-foreground">{group.note}</p>}
              <ul className="mt-1.5 divide-y overflow-hidden rounded-xl border">
                {DELIVERY_OPTIONS.filter((option) => option.group === group.id).map((option) =>
                  row(option.id, option.label, formatCharge(option))
                )}
                {group.id === 'collect' &&
                  pickupMtaaniEnabled &&
                  row(PICKUP_MTAANI, 'A Pickup Mtaani agent near you', 'varies')}
              </ul>
            </div>
          ))}
        </div>

        {choice === PICKUP_MTAANI && <PickupMtaaniSelector onSelect={onSelect} selectedRegion={selectedRegion} />}

        {selected?.needsAddress && (
          <label className="block text-sm">
            <span className="mb-1 block font-medium">
              {selected.id === 'countrywide' ? 'Town and pickup point' : 'Area and nearest landmark'}
            </span>
            <Input
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              maxLength={120}
              placeholder={selected.id === 'countrywide' ? 'e.g. Nakuru, Ronald Ngala office' : 'e.g. Kilimani, near Yaya Centre'}
              autoComplete="address-level2"
            />
            <span className="mt-1 block text-xs text-muted-foreground">
              We confirm the exact spot with you on WhatsApp.
            </span>
          </label>
        )}

        <p className="text-center text-xs text-muted-foreground">Every order is packed plainly, with nothing on the outside.</p>
      </CardContent>
    </Card>
  );
}
