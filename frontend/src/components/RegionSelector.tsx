import { useEffect, useState } from 'react';
import { Check, MapPin } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { PickupMtaaniSelector } from './PickupMtaaniSelector';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { DELIVERY_OPTIONS, formatCharge } from '../config/delivery';
import { RIDER_RATES, riderFee } from '../config/riderRates';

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
  /** Called with the fee and a description such as "Bike rider – Kilimani – near Yaya" ('' while the area is missing) */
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
  // What follows the choice's name, e.g. "Kilimani – near Yaya" for a bike rider
  const rest = initial && selectedRegion ? selectedRegion.slice(initial.order.length).replace(/^ – /, '') : '';
  const savedArea = initial?.byArea ? rest.split(' – ')[0] : '';
  const [area, setArea] = useState(savedArea && riderFee(savedArea) !== null ? savedArea : '');
  const [areaSearch, setAreaSearch] = useState('');
  const [address, setAddress] = useState(
    initial?.byArea && area ? rest.slice(area.length).replace(/^ – /, '') : rest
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

  const areaFee = selected?.byArea && area ? riderFee(area) : null;

  // Tell the page once the choice is complete (deliveries also need a place, a bike rider also needs the area)
  useEffect(() => {
    if (!selected) return;
    const place = address.trim();
    if (selected.byArea) {
      if (areaFee === null) onSelect(selected.charge, '');
      else onSelect(areaFee, place.length >= 3 ? `${selected.order} – ${area} – ${place}` : '');
    } else if (!selected.needsAddress) onSelect(selected.charge, selected.order);
    else if (place.length >= 3) onSelect(selected.charge, `${selected.order} – ${place}`);
    else onSelect(selected.charge, '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [choice, address, area]);

  // Rider areas grouped by price, narrowed by what the customer types (the chosen area always stays in the list)
  const search = areaSearch.trim().toLowerCase();
  const riderGroups = RIDER_RATES.map((rate) => ({
    fee: rate.fee,
    areas: rate.areas.filter((name) => !search || name === area || name.toLowerCase().includes(search)),
  })).filter((rate) => rate.areas.length > 0);

  const row = (id: string, label: string, note: string, price: string, disabled = false) => {
    const active = choice === id;
    return (
      <li key={id}>
        <button
          type="button"
          role="radio"
          aria-checked={active}
          aria-disabled={disabled}
          disabled={disabled}
          onClick={() => setChoice(id)}
          className={`flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm transition ${
            disabled ? 'cursor-not-allowed opacity-50' : active ? 'bg-primary/10 font-medium' : 'hover:bg-muted/50'
          }`}
        >
          <span
            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
              active ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground/40'
            }`}
          >
            {active && <Check className="h-3 w-3" strokeWidth={3} />}
          </span>
          <span className="min-w-0 flex-1 leading-snug">
            {label}
            <span className="block text-xs font-normal text-muted-foreground">{note}</span>
          </span>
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
        <ul role="radiogroup" aria-label="Delivery option" className="divide-y overflow-hidden rounded-xl border">
          {DELIVERY_OPTIONS.map((option) =>
            row(
              option.id,
              option.label,
              option.note,
              option.byArea && choice === option.id && areaFee !== null ? `KSh ${areaFee.toLocaleString()}` : formatCharge(option)
            )
          )}
          {pickupMtaaniEnabled
            ? row(PICKUP_MTAANI, 'Pickup Mtaani agent', 'Collect from an agent near you, countrywide', 'varies')
            : row(PICKUP_MTAANI, 'Pickup Mtaani agent', 'Countrywide pickup points', 'Coming soon', true)}
        </ul>

        {choice === PICKUP_MTAANI && <PickupMtaaniSelector onSelect={onSelect} selectedRegion={selectedRegion} />}

        {selected?.byArea && (
          <div className="space-y-2 text-sm">
            <label className="block">
              <span className="mb-1 block font-medium">Your area</span>
              <Input
                value={areaSearch}
                onChange={(event) => setAreaSearch(event.target.value)}
                maxLength={60}
                placeholder="Search, e.g. Kilimani"
                aria-label="Search rider areas"
              />
            </label>
            <select
              value={area}
              onChange={(event) => setArea(event.target.value)}
              aria-label="Rider delivery area"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">{riderGroups.length ? 'Choose your area' : 'No area matches your search'}</option>
              {riderGroups.map((rate) => (
                <optgroup key={rate.fee} label={`KSh ${rate.fee.toLocaleString()}`}>
                  {rate.areas.map((name) => (
                    <option key={name} value={name}>
                      {name} · KSh {rate.fee.toLocaleString()}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            {areaFee !== null && (
              <span className="block text-xs text-muted-foreground">
                Rider to {area}: KSh {areaFee.toLocaleString()}
              </span>
            )}
            <details open={areaFee === null} className="rounded-xl border bg-muted/30 px-3 py-1">
              <summary className="cursor-pointer py-1.5 text-xs font-semibold">Rider prices by area</summary>
              <ul className="divide-y pb-1">
                {RIDER_RATES.map((rate) => (
                  <li key={rate.fee} className="flex gap-3 py-1.5 text-xs">
                    <span className="w-16 shrink-0 font-semibold tabular-nums">KSh {rate.fee.toLocaleString()}</span>
                    <span className="text-muted-foreground">{rate.areas.join(', ')}</span>
                  </li>
                ))}
              </ul>
            </details>
          </div>
        )}

        {selected?.needsAddress && (
          <label className="block text-sm">
            <span className="mb-1 block font-medium">
              {selected.id === 'countrywide'
                ? 'Town and pickup point'
                : selected.byArea
                  ? 'Estate, building or nearest landmark'
                  : 'Area and nearest landmark'}
            </span>
            <Input
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              maxLength={120}
              placeholder={
                selected.id === 'countrywide'
                  ? 'e.g. Nakuru, Ronald Ngala office'
                  : selected.byArea
                    ? 'e.g. near Yaya Centre'
                    : 'e.g. Kilimani, near Yaya Centre'
              }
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
