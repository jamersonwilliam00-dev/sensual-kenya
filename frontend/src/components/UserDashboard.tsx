import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Download,
  Heart,
  KeyRound,
  LogOut,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Save,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  User,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { api, statusLabel, type Customer, type Order } from '../lib/account';
import { loadBlogPosts, formatPostDate, type BlogPost } from '../lib/blog';
import { createClient } from '../utils/supabase/client';

interface UserDashboardProps {
  customer: Customer;
  onCustomerChange: (customer: Customer) => void;
  onLogout: () => void;
  onNavigate: (section: string) => void;
}

const LIKES_KEY = 'sensual-kenya-liked-posts';
const WHATSAPP = 'https://wa.me/254112327141';
const PROGRESS = ['pending', 'confirmed', 'paid', 'processing', 'shipped', 'delivered'];

const money = (amount: number) => `KSh ${Math.round(amount || 0).toLocaleString()}`;
const formatDate = (value?: string) =>
  value ? new Date(value).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

function initials(name: string, email: string) {
  const source = name.trim() || email;
  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function UserDashboard({ customer, onCustomerChange, onLogout, onNavigate }: UserDashboardProps) {
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState<Order[] | null>(null);

  useEffect(() => {
    api<{ orders: Order[] }>('/me/orders')
      .then((data) => setOrders(data.orders))
      .catch((error) => {
        toast.error(error.message);
        setOrders([]);
      });
  }, []);

  const activeOrders = (orders ?? []).filter((o) => !['delivered', 'cancelled'].includes(o.status));
  const spent = (orders ?? []).filter((o) => o.status !== 'cancelled').reduce((sum, o) => sum + (o.total || 0), 0);
  const { profile, email } = customer;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-primary/10 bg-gradient-to-br from-primary/10 via-background to-background">
        <div className="container mx-auto px-4 py-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground shadow-lg">
                {initials(profile.name, email)}
              </div>
              <div>
                <p className="text-sm text-muted-foreground">My account</p>
                <h1 className="text-2xl md:text-3xl">Hi, {profile.name || 'there'}</h1>
                <p className="text-sm text-muted-foreground">
                  {email}
                  {profile.createdAt ? ` · Member since ${formatDate(profile.createdAt)}` : ''}
                </p>
              </div>
            </div>
            <Button variant="outline" className="gap-2 self-start md:self-auto" onClick={onLogout}>
              <LogOut className="h-4 w-4" /> Log out
            </Button>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-3 md:max-w-xl">
            {[
              { label: 'Orders', value: orders ? String(orders.length) : '…' },
              { label: 'In progress', value: orders ? String(activeOrders.length) : '…' },
              { label: 'Total spent', value: orders ? money(spent) : '…' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl border border-primary/15 bg-card p-4">
                <p className="text-xs text-muted-foreground">{stat.label}</p>
                <p className="mt-1 text-lg font-semibold">{stat.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Tabs value={tab} onValueChange={setTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 md:w-auto md:inline-grid">
            <TabsTrigger value="orders" className="gap-2">
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Orders</span>
            </TabsTrigger>
            <TabsTrigger value="profile" className="gap-2">
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">Details</span>
            </TabsTrigger>
            <TabsTrigger value="saved" className="gap-2">
              <Bookmark className="h-4 w-4" />
              <span className="hidden sm:inline">Saved</span>
            </TabsTrigger>
            <TabsTrigger value="account" className="gap-2">
              <ShieldCheck className="h-4 w-4" />
              <span className="hidden sm:inline">Privacy</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="orders">
            <OrdersTab orders={orders} onNavigate={onNavigate} />
          </TabsContent>
          <TabsContent value="profile">
            <ProfileTab customer={customer} onCustomerChange={onCustomerChange} />
          </TabsContent>
          <TabsContent value="saved">
            <SavedTab onNavigate={onNavigate} />
          </TabsContent>
          <TabsContent value="account">
            <AccountTab onLogout={onLogout} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function OrdersTab({ orders, onNavigate }: { orders: Order[] | null; onNavigate: (s: string) => void }) {
  if (orders === null) {
    return <p className="py-12 text-center text-muted-foreground">Loading your orders…</p>;
  }
  if (orders.length === 0) {
    return (
      <Card className="border-primary/20">
        <CardContent className="py-14 text-center">
          <Package className="mx-auto mb-4 h-14 w-14 text-primary/30" />
          <h3 className="mb-2 text-lg font-semibold">No orders yet</h3>
          <p className="mx-auto mb-6 max-w-sm text-sm text-muted-foreground">
            When you order while logged in, it appears here so you can follow it from WhatsApp to your door.
          </p>
          <div className="flex justify-center gap-3">
            <Button onClick={() => onNavigate('main-store')}>Shop adult toys</Button>
            <Button variant="outline" onClick={() => onNavigate('lingerie-store')}>Shop lingerie</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => {
        const step = PROGRESS.indexOf(order.status);
        const cancelled = order.status === 'cancelled';
        const ask = `${WHATSAPP}?text=${encodeURIComponent(`Hi! I'm asking about my order ${order.ref}.`)}`;
        return (
          <Card key={order.id} className="border-primary/15">
            <CardContent className="p-5">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">Order {order.ref}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(order.createdAt)}</p>
                </div>
                <Badge variant={cancelled ? 'destructive' : order.status === 'delivered' ? 'default' : 'secondary'}>
                  {statusLabel(order.status)}
                </Badge>
              </div>

              {!cancelled && (
                <div className="mb-4 flex gap-1" aria-label={`Progress: ${statusLabel(order.status)}`}>
                  {PROGRESS.map((s, i) => (
                    <div key={s} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-primary' : 'bg-primary/15'}`} />
                  ))}
                </div>
              )}

              <ul className="space-y-1 text-sm">
                {order.items.map((item, i) => (
                  <li key={i} className="flex justify-between gap-4">
                    <span>
                      {item.name}
                      {item.color ? ` (${item.color})` : ''} × {item.quantity}
                    </span>
                    <span className="text-muted-foreground">{money(item.price * item.quantity)}</span>
                  </li>
                ))}
                {!!order.deliveryFee && (
                  <li className="flex justify-between text-muted-foreground">
                    <span>Delivery{order.location ? ` (${order.location})` : ''}</span>
                    <span>{money(order.deliveryFee)}</span>
                  </li>
                )}
              </ul>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-primary/10 pt-4">
                <p className="font-semibold text-primary">Total {money(order.total)}</p>
                <a href={ask} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm" className="gap-2">
                    <MessageCircle className="h-4 w-4" /> Ask about this order
                  </Button>
                </a>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function ProfileTab({ customer, onCustomerChange }: { customer: Customer; onCustomerChange: (c: Customer) => void }) {
  const [form, setForm] = useState({
    name: customer.profile.name,
    phone: customer.profile.phone,
    location: customer.profile.location,
  });
  const [saving, setSaving] = useState(false);
  const changed =
    form.name !== customer.profile.name ||
    form.phone !== customer.profile.phone ||
    form.location !== customer.profile.location;

  const save = async () => {
    if (!form.name.trim()) {
      toast.error('Please enter your name');
      return;
    }
    setSaving(true);
    try {
      const { profile } = await api<{ profile: Customer['profile'] }>('/me', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      onCustomerChange({ ...customer, profile });
      setForm({ name: profile.name, phone: profile.phone, location: profile.location });
      toast.success('Details saved');
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="max-w-2xl border-primary/20">
      <CardHeader>
        <CardTitle>Your details</CardTitle>
        <CardDescription>Used to fill in your orders and to reach you about deliveries.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="acc-name">Name</Label>
          <Input id="acc-name" value={form.name} maxLength={80} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label>Email</Label>
          <Input value={customer.email} disabled />
          <p className="text-xs text-muted-foreground">Your login email. To change it, message us on WhatsApp.</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="acc-phone" className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-primary" /> Phone
          </Label>
          <Input id="acc-phone" type="tel" placeholder="07XX XXX XXX" value={form.phone} maxLength={20} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="acc-location" className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" /> Usual delivery area
          </Label>
          <Input id="acc-location" placeholder="e.g. Westlands, Nairobi" value={form.location} maxLength={120} onChange={(e) => setForm({ ...form, location: e.target.value })} />
        </div>
        <Button onClick={save} disabled={!changed || saving} className="gap-2">
          <Save className="h-4 w-4" /> {saving ? 'Saving…' : 'Save details'}
        </Button>
      </CardContent>
    </Card>
  );
}

function SavedTab({ onNavigate }: { onNavigate: (s: string) => void }) {
  const [posts, setPosts] = useState<BlogPost[] | null>(null);
  const likedIds = useMemo<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(LIKES_KEY) ?? '[]');
    } catch {
      return [];
    }
  }, []);

  useEffect(() => {
    loadBlogPosts().then((all) => setPosts(all.filter((post) => likedIds.includes(post.id))));
  }, [likedIds]);

  if (posts === null) return <p className="py-12 text-center text-muted-foreground">Loading…</p>;
  if (posts.length === 0) {
    return (
      <Card className="border-primary/20">
        <CardContent className="py-14 text-center">
          <Heart className="mx-auto mb-4 h-14 w-14 text-primary/30" />
          <h3 className="mb-2 text-lg font-semibold">Nothing saved yet</h3>
          <p className="mx-auto mb-6 max-w-sm text-sm text-muted-foreground">
            Tap the heart on any story in the Journal to keep it here.
          </p>
          <Button onClick={() => onNavigate('blog')}>Browse the Journal</Button>
        </CardContent>
      </Card>
    );
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => (
        <button
          key={post.id}
          onClick={() => onNavigate(`blog?article=${encodeURIComponent(post.id)}`)}
          className="rounded-xl border border-primary/15 bg-card p-5 text-left transition hover:border-primary/40 hover:shadow-md"
        >
          <p className="mb-1 text-xs uppercase tracking-wider text-primary">{post.category}</p>
          <p className="mb-2 font-semibold leading-snug">{post.title}</p>
          <p className="text-xs text-muted-foreground">{formatPostDate(post.createdAt)}</p>
        </button>
      ))}
    </div>
  );
}

function AccountTab({ onLogout }: { onLogout: () => void }) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [deleteText, setDeleteText] = useState('');

  const changePassword = async () => {
    if (password.length < 8) return toast.error('Password must be at least 8 characters');
    if (password !== confirm) return toast.error('The two passwords do not match');
    setBusy('password');
    const { error } = await createClient().auth.updateUser({ password });
    setBusy(null);
    if (error) return toast.error(error.message);
    setPassword('');
    setConfirm('');
    toast.success('Password changed');
  };

  const downloadData = async () => {
    setBusy('export');
    try {
      const data = await api('/me/export');
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'sensual-kenya-my-data.json';
      link.click();
      URL.revokeObjectURL(url);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setBusy(null);
    }
  };

  const deleteAccount = async () => {
    setBusy('delete');
    try {
      await api('/me', { method: 'DELETE' });
      toast.success('Your account has been deleted');
      onLogout();
    } catch (error: any) {
      toast.error(error.message);
      setBusy(null);
    }
  };

  return (
    <div className="grid max-w-4xl gap-6 lg:grid-cols-2">
      <Card className="border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-primary" /> Change password
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input type="password" placeholder="New password (8+ characters)" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
          <Input type="password" placeholder="Type it again" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
          <Button onClick={changePassword} disabled={busy === 'password' || !password}>
            {busy === 'password' ? 'Saving…' : 'Change password'}
          </Button>
        </CardContent>
      </Card>

      <Card className="border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5 text-primary" /> Your data
          </CardTitle>
          <CardDescription>
            We keep your name, email, phone, delivery area and the orders you place. It is used only to handle your orders and account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" className="gap-2" onClick={downloadData} disabled={busy === 'export'}>
            <Download className="h-4 w-4" /> {busy === 'export' ? 'Preparing…' : 'Download my data'}
          </Button>
        </CardContent>
      </Card>

      <Card className="border-destructive/30 lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <Trash2 className="h-5 w-5" /> Delete account
          </CardTitle>
          <CardDescription>
            This removes your login and saved details for good. Orders you already placed stay in the shop's records
            for accounting, without your email. Type <span className="font-semibold">DELETE</span> to confirm.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row">
          <Input value={deleteText} onChange={(e) => setDeleteText(e.target.value)} placeholder="DELETE" className="sm:max-w-40" />
          <Button variant="destructive" disabled={deleteText !== 'DELETE' || busy === 'delete'} onClick={deleteAccount}>
            {busy === 'delete' ? 'Deleting…' : 'Delete my account'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
