import { useEffect, useState } from 'react';
import { Loader2, Package } from 'lucide-react';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { projectId, publicAnonKey } from '../utils/supabase/info';

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-afd25991/pickup-mtaani`;

type DeliveryType = 'agent' | 'doorstep';

interface Option {
  id: number;
  name: string;
}

interface PickupMtaaniSelectorProps {
  onSelect: (charge: number, region: string) => void;
  selectedRegion?: string;
}

async function api<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { Authorization: `Bearer ${publicAnonKey}` },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body?.error || 'Pickup Mtaani is unavailable right now');
  return body as T;
}

export function PickupMtaaniSelector({ onSelect, selectedRegion }: PickupMtaaniSelectorProps) {
  const [type, setType] = useState<DeliveryType>('agent');
  const [search, setSearch] = useState('');
  const [options, setOptions] = useState<Option[]>([]);
  const [loading, setLoading] = useState(false);
  const [quoting, setQuoting] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<{ name: string; price: number } | null>(null);

  // Search agents / doorstep destinations (debounced)
  useEffect(() => {
    const term = search.trim();
    if (term.length < 2) {
      setOptions([]);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const query = `?search=${encodeURIComponent(term)}`;
        if (type === 'agent') {
          const { agents } = await api<{ agents: { id: number; business_name: string }[] }>(`/agents${query}`);
          setOptions(agents.map((a) => ({ id: a.id, name: a.business_name })));
        } else {
          const { destinations } = await api<{ destinations: Option[] }>(`/doorstep-destinations${query}`);
          setOptions(destinations);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        setOptions([]);
      } finally {
        setLoading(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [search, type]);

  const choose = async (option: Option) => {
    setQuoting(option.id);
    setError(null);
    try {
      const param = type === 'agent' ? 'receiverAgentID' : 'doorstepDestinationID';
      const { price } = await api<{ price: number }>(`/delivery-charge?type=${type}&${param}=${option.id}`);
      const label = `Pickup Mtaani ${type === 'agent' ? 'Agent' : 'Doorstep'} - ${option.name}`;
      setSelected({ name: label, price });
      onSelect(price, label);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setQuoting(null);
    }
  };

  const switchType = (next: DeliveryType) => {
    setType(next);
    setOptions([]);
    setSearch('');
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        {(['agent', 'doorstep'] as DeliveryType[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => switchType(t)}
            className={`rounded-md border px-3 py-2 text-sm transition-colors ${
              type === t ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'
            }`}
          >
            {t === 'agent' ? 'Collect at Agent' : 'Doorstep Delivery'}
          </button>
        ))}
      </div>

      <div>
        <Label htmlFor="pm-search">
          {type === 'agent' ? 'Search for a Pickup Mtaani agent near you' : 'Search for your area'}
        </Label>
        <Input
          id="pm-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={type === 'agent' ? 'e.g. Kisumu, Nakuru, Rongai' : 'e.g. Kileleshwa'}
        />
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Searching...
        </div>
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}

      {!loading && options.length > 0 && (
        <div className="max-h-60 overflow-y-auto rounded-md border divide-y">
          {options.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => choose(option)}
              disabled={quoting !== null}
              className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-muted disabled:opacity-60"
            >
              <span>{option.name}</span>
              {quoting === option.id && <Loader2 className="h-4 w-4 animate-spin" />}
            </button>
          ))}
        </div>
      )}

      {!loading && !error && search.trim().length >= 2 && options.length === 0 && (
        <p className="text-sm text-muted-foreground">No matches found.</p>
      )}

      {selected && selectedRegion === selected.name && (
        <div className="p-4 bg-primary/10 rounded-lg text-center">
          <p className="text-sm text-muted-foreground mb-1">Delivery Charge</p>
          <p className="text-2xl text-primary">KSh {selected.price.toLocaleString()}</p>
          <Badge variant="secondary" className="mt-2 whitespace-normal">
            <Package className="h-3 w-3 mr-1" />
            {selected.name}
          </Badge>
        </div>
      )}

      <p className="text-xs text-muted-foreground text-center">
        Discreet packaging • Countrywide via Pickup Mtaani
      </p>
    </div>
  );
}
