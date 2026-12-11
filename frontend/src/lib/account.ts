import { createClient } from '../utils/supabase/client';
import { projectId, publicAnonKey } from '../utils/supabase/info';

export const API = `https://${projectId}.supabase.co/functions/v1/make-server-afd25991`;

export interface CustomerProfile {
  name: string;
  phone: string;
  location: string;
  createdAt?: string;
  ageConfirmedAt?: string | null;
}

export interface Customer {
  email: string;
  profile: CustomerProfile;
}

export interface OrderItem {
  id?: string;
  name: string;
  price: number;
  quantity: number;
  color?: string;
}

export interface Order {
  id: string;
  ref: string;
  status: string;
  createdAt: string;
  source?: string;
  customerName?: string;
  phone?: string;
  email?: string;
  location?: string;
  notes?: string;
  items: OrderItem[];
  subtotal?: number;
  deliveryFee?: number;
  total: number;
  userId?: string;
  accountEmail?: string;
  accountDeleted?: boolean;
  adminNote?: string;
}

export const ORDER_STATUSES: { value: string; label: string }[] = [
  { value: 'pending', label: 'Sent on WhatsApp' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'paid', label: 'Paid' },
  { value: 'processing', label: 'Packing' },
  { value: 'shipped', label: 'On the way' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export const statusLabel = (status: string) =>
  ORDER_STATUSES.find((s) => s.value === status)?.label ?? status;

/** The signed-in customer's access token, refreshed by Supabase when needed. */
export async function accessToken(): Promise<string | null> {
  const { data } = await createClient().auth.getSession();
  return data.session?.access_token ?? null;
}

/** Calls the shop server as the signed-in customer (or as a guest). */
export async function api<T = any>(path: string, init: RequestInit = {}): Promise<T> {
  const token = (await accessToken()) ?? publicAnonKey;
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(init.headers ?? {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
  return data as T;
}

/** Loads the signed-in customer, or null for guests and admins. */
export async function loadCustomer(): Promise<Customer | null> {
  const me = await loadSignedIn();
  return me && !me.isAdmin ? me.customer : null;
}

/** Who is signed in: a customer, the shop admin, or nobody. */
export async function loadSignedIn(): Promise<{ isAdmin: boolean; customer: Customer; token: string } | null> {
  const token = await accessToken();
  if (!token) return null;
  try {
    const me = await api<{ email: string; isAdmin: boolean; profile: CustomerProfile }>('/me');
    return { isAdmin: me.isAdmin, customer: { email: me.email, profile: me.profile }, token };
  } catch {
    return null;
  }
}

/**
 * The admin signed in through the customer login (e.g. with Google): open the admin panel.
 * Reloading lets the app verify the admin token the usual way.
 */
export function openAdminPanel(token: string) {
  localStorage.setItem('sensual-kenya-admin', token);
  window.location.hash = `/${import.meta.env.VITE_ADMIN_PATH}`;
  window.location.reload();
}

/** Short reference the customer and the shop can both quote, e.g. SK-7Q4M2X. */
export function newOrderRef() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return `SK-${Array.from(bytes, (b) => chars[b % chars.length]).join('')}`;
}

/**
 * Saves a copy of an order sent on WhatsApp, so it shows in the customer's account and the
 * admin Orders tab. Never blocks the WhatsApp order: failures are only logged.
 */
export function recordOrder(order: {
  ref: string;
  source: 'cart' | 'checkout';
  items: OrderItem[];
  deliveryFee: number;
  customerName?: string;
  phone?: string;
  email?: string;
  location?: string;
  notes?: string;
}) {
  api('/orders', { method: 'POST', body: JSON.stringify(order), keepalive: true }).catch((error) =>
    console.warn('Order record not saved:', error)
  );
}

// ---------- Google sign-in ----------

const GOOGLE_PENDING = 'sensual-kenya-google-login';
// Read before Supabase tidies the address bar: Google sign-in returns with #access_token=...
const RETURNED_FROM_OAUTH = /[#&]access_token=/.test(window.location.hash);
let googleCheck: Promise<boolean> | null = null;

/** True once Google is switched on in Supabase (Authentication > Providers). */
export function googleEnabled(): Promise<boolean> {
  googleCheck ??= fetch(`https://${projectId}.supabase.co/auth/v1/settings`, { headers: { apikey: publicAnonKey } })
    .then((res) => res.json())
    .then((settings) => settings?.external?.google === true)
    .catch(() => false);
  return googleCheck;
}

/** Sends the visitor to Google; they come back to the home page signed in. */
export async function signInWithGoogle() {
  sessionStorage.setItem(GOOGLE_PENDING, '1');
  const { error } = await createClient().auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}/` },
  });
  if (error) {
    sessionStorage.removeItem(GOOGLE_PENDING);
    throw error;
  }
}

/** Whether the visitor has just come back from Google (read once). */
export function takeGoogleReturn(): boolean {
  // The flag is lost if the visitor started on sensualkenya.co.ke and came back to www.
  const pending = sessionStorage.getItem(GOOGLE_PENDING) === '1' || RETURNED_FROM_OAUTH;
  sessionStorage.removeItem(GOOGLE_PENDING);
  return pending;
}
