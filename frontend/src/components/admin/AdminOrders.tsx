import { useMemo, useState } from 'react';
import { MessageCircle, Phone, Search, User } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { ORDER_STATUSES, statusLabel, type Order } from '../../lib/account';

interface AdminOrdersProps {
  orders: Order[];
  onStatusChange: (orderId: string, status: string) => void;
}

const money = (amount: number) => `KSh ${Math.round(amount || 0).toLocaleString()}`;

function whatsappNumber(phone?: string) {
  const digits = (phone ?? '').replace(/\D/g, '');
  if (digits.startsWith('254')) return digits;
  if (digits.startsWith('0')) return `254${digits.slice(1)}`;
  if (digits.length === 9) return `254${digits}`;
  return digits;
}

export function AdminOrders({ orders, onStatusChange }: AdminOrdersProps) {
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');

  const counts = useMemo(() => {
    const result: Record<string, number> = { all: orders.length };
    for (const order of orders) result[order.status] = (result[order.status] ?? 0) + 1;
    return result;
  }, [orders]);

  const shown = orders.filter((order) => {
    if (filter !== 'all' && order.status !== filter) return false;
    if (!query.trim()) return true;
    const haystack = [order.ref, order.customerName, order.phone, order.email, order.accountEmail, order.location, ...order.items.map((i) => i.name)]
      .join(' ')
      .toLowerCase();
    return haystack.includes(query.trim().toLowerCase());
  });

  const revenue = orders
    .filter((o) => ['paid', 'processing', 'shipped', 'delivered'].includes(o.status))
    .reduce((sum, o) => sum + (o.total || 0), 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { label: 'All orders', value: counts.all ?? 0 },
          { label: 'Waiting (sent on WhatsApp)', value: counts.pending ?? 0 },
          { label: 'On the way', value: (counts.shipped ?? 0) + (counts.processing ?? 0) },
          { label: 'Paid revenue', value: money(revenue) },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <p className="mt-1 text-xl font-semibold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search by ref, name, phone or product" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="sm:w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses ({counts.all ?? 0})</SelectItem>
            {ORDER_STATUSES.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label} ({counts[s.value] ?? 0})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <p className="text-xs text-muted-foreground">
        Orders are saved here when a customer taps “Complete Order via WhatsApp”. Not every saved order was actually
        sent, so confirm it in WhatsApp, then update the status. Customers with an account see the status in their
        account.
      </p>

      {shown.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">No orders match.</CardContent>
        </Card>
      ) : (
        shown.map((order) => {
          const wa = whatsappNumber(order.phone);
          return (
            <Card key={order.id}>
              <CardContent className="space-y-3 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{order.ref ?? order.id}</p>
                    <p className="text-xs text-muted-foreground">
                      {order.createdAt ? new Date(order.createdAt).toLocaleString('en-KE') : ''}
                      {order.source ? ` · from ${order.source}` : ''}
                    </p>
                  </div>
                  <Select value={order.status} onValueChange={(status) => onStatusChange(order.id, status)}>
                    <SelectTrigger className="w-44">
                      <SelectValue>{statusLabel(order.status)}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {ORDER_STATUSES.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
                  <span className="flex items-center gap-1.5">
                    <User className="h-4 w-4 text-primary" />
                    {order.customerName || 'Guest'}
                  </span>
                  {order.phone && (
                    <a href={`tel:${order.phone}`} className="flex items-center gap-1.5 hover:text-primary">
                      <Phone className="h-4 w-4 text-primary" /> {order.phone}
                    </a>
                  )}
                  {wa && (
                    <a href={`https://wa.me/${wa}?text=${encodeURIComponent(`Hi! About your Sensual Kenya order ${order.ref}:`)}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-[#25D366] hover:underline">
                      <MessageCircle className="h-4 w-4" /> WhatsApp
                    </a>
                  )}
                  {order.location && <span className="text-muted-foreground">📍 {order.location}</span>}
                  {order.accountEmail && <Badge variant="secondary">Account: {order.accountEmail}</Badge>}
                </div>

                <ul className="space-y-0.5 text-sm">
                  {order.items?.map((item, i) => (
                    <li key={i}>
                      {item.name}
                      {item.color ? ` (${item.color})` : ''} × {item.quantity}
                      <span className="text-muted-foreground"> · {money(item.price * item.quantity)}</span>
                    </li>
                  ))}
                </ul>
                {order.notes && <p className="rounded bg-muted p-2 text-xs">Note: {order.notes}</p>}
                <p className="font-semibold text-primary">
                  Total {money(order.total)}
                  {order.deliveryFee ? <span className="font-normal text-muted-foreground"> (incl. delivery {money(order.deliveryFee)})</span> : null}
                </p>
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );
}
