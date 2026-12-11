import { useEffect, useState } from 'react';
import { Copy, KeyRound, MessageCircle, Search, Trash2, Users } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { Input } from '../ui/input';
import { API } from '../../lib/account';

interface CustomerRow {
  id: string;
  email: string;
  name: string;
  phone: string;
  location: string;
  createdAt: string;
  lastSignIn?: string;
  orderCount: number;
  totalSpent: number;
}

const money = (amount: number) => `KSh ${Math.round(amount || 0).toLocaleString()}`;
const date = (value?: string) => (value ? new Date(value).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');

function whatsappNumber(phone?: string) {
  const digits = (phone ?? '').replace(/\D/g, '');
  if (digits.startsWith('254')) return digits;
  if (digits.startsWith('0')) return `254${digits.slice(1)}`;
  return digits;
}

export function AdminCustomers({ accessToken }: { accessToken: string }) {
  const [customers, setCustomers] = useState<CustomerRow[] | null>(null);
  const [query, setQuery] = useState('');
  const [tempPassword, setTempPassword] = useState<{ id: string; password: string } | null>(null);

  const call = async (path: string, init: RequestInit = {}) => {
    const res = await fetch(`${API}${path}`, {
      ...init,
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  };

  const load = () =>
    call('/admin/customers')
      .then((data) => setCustomers(data.customers))
      .catch((error) => {
        toast.error(error.message);
        setCustomers([]);
      });

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const makeTempPassword = async (customer: CustomerRow) => {
    if (!confirm(`Set a new temporary password for ${customer.email}? Their old password stops working.`)) return;
    try {
      const data = await call(`/admin/customers/${customer.id}/temporary-password`, { method: 'POST' });
      setTempPassword({ id: customer.id, password: data.password });
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const remove = async (customer: CustomerRow) => {
    if (!confirm(`Delete the account for ${customer.email}? Their orders stay in Orders, without the email.`)) return;
    try {
      await call(`/admin/customers/${customer.id}`, { method: 'DELETE' });
      toast.success('Customer account deleted');
      load();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const shown = (customers ?? []).filter((c) =>
    [c.name, c.email, c.phone, c.location].join(' ').toLowerCase().includes(query.trim().toLowerCase())
  );

  const exportCsv = () => {
    const rows = [['Name', 'Email', 'Phone', 'Area', 'Joined', 'Orders', 'Spent (KSh)']].concat(
      shown.map((c) => [c.name, c.email, c.phone, c.location, date(c.createdAt), String(c.orderCount), String(c.totalSpent)])
    );
    const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sensual-kenya-customers.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" /> Customers ({customers?.length ?? '…'})
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">People who opened an account on the website.</p>
        </div>
        <Button variant="outline" size="sm" onClick={exportCsv} disabled={!shown.length}>
          Download CSV
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" placeholder="Search by name, email, phone or area" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      {customers === null ? (
        <p className="py-8 text-center text-muted-foreground">Loading customers…</p>
      ) : shown.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            {customers.length === 0 ? 'No customer accounts yet.' : 'No customers match.'}
          </CardContent>
        </Card>
      ) : (
        shown.map((customer) => {
          const wa = whatsappNumber(customer.phone);
          const temp = tempPassword?.id === customer.id ? tempPassword.password : null;
          return (
            <Card key={customer.id}>
              <CardContent className="space-y-3 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{customer.name || '(no name)'}</p>
                    <p className="text-sm text-muted-foreground">{customer.email}</p>
                    <p className="text-sm text-muted-foreground">
                      {customer.phone || 'No phone'}
                      {customer.location ? ` · ${customer.location}` : ''}
                    </p>
                  </div>
                  <div className="text-right text-sm">
                    <p>
                      <span className="font-semibold">{customer.orderCount}</span> orders · {money(customer.totalSpent)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Joined {date(customer.createdAt)} · Last login {date(customer.lastSignIn)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {wa && (
                    <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">
                      <Button size="sm" variant="outline" className="gap-1.5">
                        <MessageCircle className="h-4 w-4" /> WhatsApp
                      </Button>
                    </a>
                  )}
                  <Button size="sm" variant="outline" className="gap-1.5" onClick={() => makeTempPassword(customer)}>
                    <KeyRound className="h-4 w-4" /> Temporary password
                  </Button>
                  <Button size="sm" variant="outline" className="gap-1.5 text-destructive" onClick={() => remove(customer)}>
                    <Trash2 className="h-4 w-4" /> Delete
                  </Button>
                </div>

                {temp && (
                  <div className="flex flex-wrap items-center gap-3 rounded-md border border-primary/30 bg-primary/5 p-3 text-sm">
                    <span>
                      New password: <code className="font-mono text-base font-semibold">{temp}</code>
                    </span>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="gap-1"
                      onClick={() => navigator.clipboard.writeText(temp).then(() => toast.success('Copied'))}
                    >
                      <Copy className="h-4 w-4" /> Copy
                    </Button>
                    <span className="text-xs text-muted-foreground">
                      Send it only to the customer's own number, and ask them to change it in their account.
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );
}
