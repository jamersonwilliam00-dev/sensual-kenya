import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'jsr:@supabase/supabase-js@2';
import * as kv from './kv_store.tsx';

const app = new Hono();

app.use('*', cors());
app.use('*', logger(console.log));

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

// ==================== STORAGE ====================
// Product and blog media live in a PUBLIC bucket so their links never expire.
// (They used to be served through signed links that expired after a year, which broke product photos.)
// Profile pictures stay in a private bucket.
const MEDIA_BUCKET = 'make-afd25991-images';
const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10MB
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50MB

const STORAGE_BUCKETS = [
  { name: MEDIA_BUCKET, options: { public: true, fileSizeLimit: MAX_VIDEO_BYTES } },
  { name: 'make-afd25991-profile-pictures', options: { public: false, fileSizeLimit: 5242880 } },
];

async function initStorage() {
  const { data: existing } = await supabase.storage.listBuckets();

  for (const { name, options } of STORAGE_BUCKETS) {
    const bucket = existing?.find((b) => b.name === name);
    if (!bucket) {
      await supabase.storage.createBucket(name, options);
      console.log(`Created bucket: ${name}`);
    } else if (bucket.public !== options.public || bucket.file_size_limit !== options.fileSizeLimit) {
      await supabase.storage.updateBucket(name, options);
      console.log(`Updated bucket settings: ${name}`);
    }
  }
}

function publicMediaUrl(path: string) {
  return supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}

// Turns an old expiring signed link to our media bucket into its permanent public link
function permanentMediaUrl(url: unknown) {
  if (typeof url !== 'string') return url;
  // Case-insensitive: some saved links have "/Storage/" typed with a capital S.
  const match = url.match(new RegExp(`/storage/v1/object/(?:sign|public)/${MEDIA_BUCKET}/([^?]+)`, 'i'));
  return match ? publicMediaUrl(decodeURIComponent(match[1])) : url;
}

// Repairs every media link on a product or blog post as it is read
function withPermanentMedia<T extends Record<string, any>>(item: T): T {
  if (!item || typeof item !== 'object') return item;
  const fixed: Record<string, any> = { ...item };
  if (fixed.image) fixed.image = permanentMediaUrl(fixed.image);
  if (fixed.video) fixed.video = permanentMediaUrl(fixed.video);
  if (Array.isArray(fixed.images)) fixed.images = fixed.images.map(permanentMediaUrl);
  if (Array.isArray(fixed.colors)) {
    fixed.colors = fixed.colors.map((color: any) =>
      color && color.image ? { ...color, image: permanentMediaUrl(color.image) } : color
    );
  }
  return fixed as T;
}

// Initialize analytics on startup
async function initAnalytics() {
  const existingAnalytics = await kv.get('analytics:meta');
  if (!existingAnalytics) {
    await kv.set('analytics:meta', {
      initialized: new Date().toISOString(),
      version: '1.0'
    });
  }
}

// Initialize storage and analytics on startup
initStorage();
initAnalytics();

// Helper to get user from token
async function getUser(request: Request) {
  const accessToken = request.headers.get('Authorization')?.split(' ')[1];
  if (!accessToken) return null;
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  return user;
}

// 🔒 NEW: Helper to require admin access
function adminEmails() {
  // Comma-separated list, set as a Supabase function secret.
  return (Deno.env.get('ADMIN_EMAILS') || '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

async function requireAdmin(request: Request) {
  const user = await getUser(request);
  
  if (!user) {
    return { authorized: false, error: 'Authentication required', status: 401 };
  }
  
  // Admins are the accounts listed in ADMIN_EMAILS (a function secret), or
  // accounts given role "admin" in app_metadata. Never trust user_metadata:
  // every signed-in user can change their own.
  const isAdmin =
    user.app_metadata?.role === 'admin' ||
    (!!user.email && adminEmails().includes(user.email.toLowerCase()));
  
  if (!isAdmin) {
    console.log(`⚠️ SECURITY: Unauthorized admin access attempt by ${user.email} at ${new Date().toISOString()}`);
    return { authorized: false, error: 'Forbidden: Admin privileges required', status: 403 };
  }
  
  return { authorized: true, user };
}

function isAdminUser(user: any) {
  return (
    user?.app_metadata?.role === 'admin' ||
    (!!user?.email && adminEmails().includes(String(user.email).toLowerCase()))
  );
}

// ==================== CUSTOMERS ====================
// A customer's profile lives at customer:<auth user id>.
const customerKey = (id: string) => `customer:${id}`;

function cleanText(value: unknown, max: number) {
  // React escapes text when showing it, so just drop angle brackets and control characters.
  return typeof value === 'string'
    ? value.replace(/[<>\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max)
    : '';
}

function cleanPhone(value: unknown) {
  return typeof value === 'string' ? value.replace(/[^\d+ ]/g, '').trim().slice(0, 20) : '';
}

async function loadCustomer(user: any) {
  const saved = await kv.get(customerKey(user.id));
  return {
    // Google sign-ins bring their name as full_name/name
    name: saved?.name ?? user.user_metadata?.name ?? user.user_metadata?.full_name ?? '',
    phone: saved?.phone ?? '',
    location: saved?.location ?? '',
    createdAt: saved?.createdAt ?? user.created_at,
    ageConfirmedAt: saved?.ageConfirmedAt ?? null,
  };
}

async function ordersForUser(userId: string) {
  const all = await kv.getByPrefix('orders:');
  return (all || [])
    .filter((order: any) => order?.userId === userId)
    .sort((a: any, b: any) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

/** Signed-in shop customer (not an admin). */
async function requireCustomer(request: Request) {
  const user = await getUser(request);
  if (!user) return { user: null, error: 'Please log in again', status: 401 as const };
  return { user, error: null, status: 200 as const };
}

// Helper to track analytics
// Views only bump the daily totals; storing each one filled the database with rows nobody reads.
const COUNT_ONLY_EVENTS = new Set(['page_view', 'product_view', 'blog_view']);

async function trackEvent(eventType: string, data: any) {
  try {
    if (!COUNT_ONLY_EVENTS.has(eventType)) {
      const eventId = `analytics:events:${Date.now()}:${Math.random().toString(36).substring(7)}`;
      await kv.set(eventId, {
        type: eventType,
        data,
        timestamp: new Date().toISOString()
      });
    }
    // Now and then, clear out old event records and expired rate-limit counters
    if (Math.random() < 0.02) cleanUpOldRecords();

    // Update daily stats
    const today = new Date().toISOString().split('T')[0];
    const statsKey = `analytics:daily:${today}`;
    const dailyStats = await kv.get(statsKey) || {
      date: today,
      pageViews: 0,
      productViews: 0,
      orders: 0,
      revenue: 0,
      signups: 0
    };

    // Update relevant counter
    if (eventType === 'page_view') dailyStats.pageViews++;
    if (eventType === 'product_view') dailyStats.productViews++;
    if (eventType === 'order_created') {
      dailyStats.orders++;
      dailyStats.revenue += data.amount || 0;
    }
    if (eventType === 'user_signup') dailyStats.signups++;

    await kv.set(statsKey, dailyStats);
  } catch (error) {
    console.log('Error tracking event:', error);
  }
}

const KV_TABLE = 'kv_store_afd25991';

async function cleanUpOldRecords() {
  try {
    const eventsCutoff = Date.now() - 90 * 24 * 60 * 60 * 1000; // keep 90 days of events
    await supabase.from(KV_TABLE).delete().like('key', 'analytics:events:%').lt('key', `analytics:events:${eventsCutoff}`);
    const windowCutoff = Math.floor(Date.now() / 1000 / 3600) - 24; // rate-limit hours older than a day
    await supabase.from(KV_TABLE).delete().like('key', 'ratelimit:%').lt('key', `ratelimit:${windowCutoff}`);
  } catch (error) {
    console.log('Cleanup error:', error);
  }
}

// ==================== RATE LIMITS ====================
// Counts requests per visitor (IP address) per hour, so bots can't flood sign-ups or orders.
function clientIp(request: Request) {
  return (
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'
  );
}

/** True if this visitor may go ahead; false once they pass `limit` in the current hour. */
async function withinRateLimit(request: Request, action: string, limit: number) {
  try {
    const hour = Math.floor(Date.now() / 1000 / 3600);
    const key = `ratelimit:${hour}:${action}:${clientIp(request)}`;
    const count = ((await kv.get(key)) as number | null) ?? 0;
    if (count >= limit) return false;
    await kv.set(key, count + 1);
    return true;
  } catch (error) {
    console.log('Rate limit check failed:', error);
    return true; // never block real customers because of a counting error
  }
}

const TOO_MANY = 'Too many attempts. Please wait a while and try again, or message us on WhatsApp.';

// Helper to validate input
function validateInput(data: any, requiredFields: string[]) {
  for (const field of requiredFields) {
    if (!data[field]) {
      throw new Error(`Missing required field: ${field}`);
    }
  }
}

// Helper to sanitize user input (prevent XSS)
function sanitize(input: string): string {
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

// ============ AUTH ROUTES ============

app.post('/make-server-afd25991/signup', async (c) => {
  try {
    if (!(await withinRateLimit(c.req.raw, 'signup', 5))) return c.json({ error: TOO_MANY }, 429);
    const body = await c.req.json();
    const email = String(body.email ?? '').trim().toLowerCase();
    const password = String(body.password ?? '');
    const name = cleanText(body.name, 80);
    const phone = cleanPhone(body.phone);

    if (!email || !password || !name) {
      return c.json({ error: 'Please enter your name, email and a password' }, 400);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return c.json({ error: 'Please enter a valid email address' }, 400);
    }
    if (password.length < 8) {
      return c.json({ error: 'Password must be at least 8 characters' }, 400);
    }
    if (body.ageConfirmed !== true) {
      return c.json({ error: 'You must be 18 or older to open an account' }, 400);
    }

    // Admin accounts are never created through public sign-up.
    if (adminEmails().includes(email)) {
      return c.json({ error: 'This email cannot be used to sign up' }, 403);
    }

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      // There is no email service set up, so accounts are confirmed straight away.
      email_confirm: true,
    });

    if (error) {
      if (/already (been )?registered|already exists/i.test(error.message)) {
        return c.json({ error: 'An account with this email already exists. Please log in instead.' }, 409);
      }
      console.log('Signup error:', error.message);
      return c.json({ error: 'Could not create the account. Please try again.' }, 400);
    }

    await kv.set(customerKey(data.user.id), {
      name,
      phone,
      location: '',
      createdAt: new Date().toISOString(),
      ageConfirmedAt: new Date().toISOString(),
    });
    await trackEvent('user_signup', {});

    return c.json({ success: true });
  } catch (error: any) {
    console.log('Signup exception:', error?.message);
    return c.json({ error: 'Could not create the account. Please try again.' }, 500);
  }
});

// ============ CUSTOMER ACCOUNT ROUTES ============

app.get('/make-server-afd25991/me', async (c) => {
  const { user, error, status } = await requireCustomer(c.req.raw);
  if (!user) return c.json({ error }, status);
  return c.json({ email: user.email, isAdmin: isAdminUser(user), profile: await loadCustomer(user) });
});

app.put('/make-server-afd25991/me', async (c) => {
  const { user, error, status } = await requireCustomer(c.req.raw);
  if (!user) return c.json({ error }, status);
  const body = await c.req.json();
  const current = await loadCustomer(user);
  const name = cleanText(body.name, 80) || current.name;
  const profile = {
    ...current,
    name,
    phone: body.phone === undefined ? current.phone : cleanPhone(body.phone),
    location: body.location === undefined ? current.location : cleanText(body.location, 120),
    // Google sign-ups confirm they are 18+ on the button, recorded on their first visit back.
    ageConfirmedAt: current.ageConfirmedAt ?? (body.ageConfirmed === true ? new Date().toISOString() : null),
    updatedAt: new Date().toISOString(),
  };
  await kv.set(customerKey(user.id), profile);
  if (name !== user.user_metadata?.name) {
    await supabase.auth.admin.updateUserById(user.id, { user_metadata: { ...user.user_metadata, name } });
  }
  return c.json({ success: true, profile });
});

app.get('/make-server-afd25991/me/orders', async (c) => {
  const { user, error, status } = await requireCustomer(c.req.raw);
  if (!user) return c.json({ error }, status);
  return c.json({ orders: await ordersForUser(user.id) });
});

// Everything we hold about the customer, as a download
app.get('/make-server-afd25991/me/export', async (c) => {
  const { user, error, status } = await requireCustomer(c.req.raw);
  if (!user) return c.json({ error }, status);
  return c.json({
    exportedAt: new Date().toISOString(),
    account: { email: user.email, createdAt: user.created_at, lastSignIn: user.last_sign_in_at },
    profile: await loadCustomer(user),
    orders: await ordersForUser(user.id),
    reviews: (await reviewsByUser(user.id)).map(publicReview),
  });
});

// Deletes the account and profile. Past orders stay in the shop's records but are unlinked
// from the account and stripped of the email address.
app.delete('/make-server-afd25991/me', async (c) => {
  const { user, error, status } = await requireCustomer(c.req.raw);
  if (!user) return c.json({ error }, status);
  if (isAdminUser(user)) return c.json({ error: 'Admin accounts cannot be deleted here' }, 403);
  await deleteCustomer(user.id);
  return c.json({ success: true });
});

async function deleteCustomer(userId: string) {
  const orders = await ordersForUser(userId);
  for (const order of orders) {
    const { userId: _u, accountEmail: _e, ...rest } = order;
    await kv.set(order.id, { ...rest, accountDeleted: true });
  }
  const reviews = await reviewsByUser(userId);
  if (reviews.length) await kv.mdel(reviews.map((review: any) => review.id));
  await kv.del(customerKey(userId));
  const { error } = await supabase.auth.admin.deleteUser(userId);
  if (error) throw error;
}

// ============ REVIEWS ============
// Customers review products under a first name or initials. Every review waits for the
// shop's approval before it is shown. Stored as reviews:<productId>:<time>:<random>.

const REVIEW_STATUSES = ['pending', 'approved', 'rejected'];

async function reviewsByUser(userId: string) {
  const all = (await kv.getByPrefix('reviews:')) || [];
  return all.filter((review: any) => review?.userId === userId);
}

/** What visitors see: no account id or email. */
function publicReview(review: any) {
  return {
    id: review.id,
    productId: review.productId,
    rating: review.rating,
    name: review.name,
    location: review.location || '',
    comment: review.comment,
    verified: !!review.verified,
    createdAt: review.createdAt,
    status: review.status,
  };
}

/** Whether the customer has an order that includes the product (cart lines are "<id>" or "<id>::<colour>"). */
async function hasBought(userId: string, productId: string) {
  const orders = await ordersForUser(userId);
  return orders.some((order: any) =>
    (order.items || []).some((item: any) => item.id === productId || String(item.id).startsWith(`${productId}::`)),
  );
}

// Approved reviews for one product, with the average rating - PUBLIC
app.get('/make-server-afd25991/reviews', async (c) => {
  const productId = cleanText(c.req.query('productId'), 80);
  if (!productId) return c.json({ error: 'Missing product' }, 400);
  const reviews = ((await kv.getByPrefix(`reviews:${productId}:`)) || [])
    .filter((review: any) => review?.status === 'approved')
    .sort((a: any, b: any) => String(b.createdAt).localeCompare(String(a.createdAt)))
    .map(publicReview);
  const average = reviews.length ? reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviews.length : 0;
  return c.json({ reviews, count: reviews.length, average: Math.round(average * 10) / 10 });
});

// The signed-in customer's own review of a product, whatever its status
app.get('/make-server-afd25991/me/reviews', async (c) => {
  const { user, error, status } = await requireCustomer(c.req.raw);
  if (!user) return c.json({ error }, status);
  const productId = cleanText(c.req.query('productId'), 80);
  const mine = (await reviewsByUser(user.id)).filter((review: any) => !productId || review.productId === productId);
  return c.json({ reviews: mine.map(publicReview) });
});

// Write or update a review. One review per customer per product; editing sends it back for approval.
app.post('/make-server-afd25991/reviews', async (c) => {
  const { user, error, status } = await requireCustomer(c.req.raw);
  if (!user) return c.json({ error }, status);
  if (!(await withinRateLimit(c.req.raw, 'review', 10))) return c.json({ error: TOO_MANY }, 429);
  try {
    const body = await c.req.json();
    const productId = cleanText(body.productId, 80);
    const rating = Math.round(Number(body.rating));
    const name = cleanText(body.name, 40);
    const location = cleanText(body.location, 40);
    const comment = cleanText(body.comment, 1000);

    if (!/^products:/.test(productId) || !(await kv.get(productId))) return c.json({ error: 'Product not found' }, 404);
    if (!(rating >= 1 && rating <= 5)) return c.json({ error: 'Please choose 1 to 5 stars' }, 400);
    if (name.length < 1) return c.json({ error: 'Please add a name or initials to show' }, 400);
    if (comment.length < 10) return c.json({ error: 'Please write a little more (at least 10 characters)' }, 400);

    const existing = (await reviewsByUser(user.id)).find((review: any) => review.productId === productId);
    const now = new Date().toISOString();
    const id = existing?.id ?? `reviews:${productId}:${Date.now()}:${Math.random().toString(36).slice(2, 8)}`;
    const review = {
      id,
      productId,
      userId: user.id,
      rating,
      name,
      location,
      comment,
      verified: await hasBought(user.id, productId),
      status: 'pending',
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    await kv.set(id, review);
    await trackEvent('review_submitted', { productId, rating });
    return c.json({ success: true, review: publicReview(review) });
  } catch (err) {
    console.log('Error saving review:', err);
    return c.json({ error: 'Could not save your review' }, 500);
  }
});

// Admin: every review, newest first, with the product name and the reviewer's email
app.get('/make-server-afd25991/admin/reviews', async (c) => {
  const { authorized, error, status } = await requireAdmin(c.req.raw);
  if (!authorized) return c.json({ error }, status);
  const reviews = ((await kv.getByPrefix('reviews:')) || []).sort((a: any, b: any) =>
    String(b.updatedAt ?? b.createdAt).localeCompare(String(a.updatedAt ?? a.createdAt)),
  );
  const productIds = [...new Set(reviews.map((review: any) => review.productId))] as string[];
  const products = productIds.length ? await kv.mget(productIds) : [];
  const names = new Map(productIds.map((id, i) => [id, products[i]?.name ?? 'Deleted product']));
  const emails = new Map<string, string>();
  for (const userId of new Set(reviews.map((review: any) => review.userId)) as Set<string>) {
    const { data } = await supabase.auth.admin.getUserById(userId);
    emails.set(userId, data?.user?.email ?? '');
  }
  return c.json({
    reviews: reviews.map((review: any) => ({
      ...publicReview(review),
      productName: names.get(review.productId),
      email: emails.get(review.userId) ?? '',
    })),
  });
});

// Admin: approve or hide a review
app.patch('/make-server-afd25991/admin/reviews', async (c) => {
  const { authorized, error, status } = await requireAdmin(c.req.raw);
  if (!authorized) return c.json({ error }, status);
  const body = await c.req.json();
  const id = String(body.id ?? '');
  if (!id.startsWith('reviews:') || !REVIEW_STATUSES.includes(body.status)) return c.json({ error: 'Invalid request' }, 400);
  const review = await kv.get(id);
  if (!review) return c.json({ error: 'Review not found' }, 404);
  await kv.set(id, { ...review, status: body.status });
  return c.json({ success: true });
});

// Admin: delete a review for good
app.delete('/make-server-afd25991/admin/reviews', async (c) => {
  const { authorized, error, status } = await requireAdmin(c.req.raw);
  if (!authorized) return c.json({ error }, status);
  const id = String(c.req.query('id') ?? '');
  if (!id.startsWith('reviews:')) return c.json({ error: 'Invalid request' }, 400);
  await kv.del(id);
  return c.json({ success: true });
});

// ============ ADMIN: CUSTOMERS ============

app.get('/make-server-afd25991/admin/customers', async (c) => {
  const { authorized, error, status } = await requireAdmin(c.req.raw);
  if (!authorized) return c.json({ error }, status);

  const users: any[] = [];
  for (let page = 1; page <= 20; page++) {
    const { data, error: listError } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (listError) return c.json({ error: listError.message }, 500);
    users.push(...data.users);
    if (data.users.length < 200) break;
  }

  const orders = (await kv.getByPrefix('orders:')) || [];
  const customers = await Promise.all(
    users
      .filter((user) => !isAdminUser(user))
      .map(async (user) => {
        const profile = await loadCustomer(user);
        const mine = orders.filter((order: any) => order?.userId === user.id);
        return {
          id: user.id,
          email: user.email,
          ...profile,
          lastSignIn: user.last_sign_in_at,
          orderCount: mine.length,
          totalSpent: mine
            .filter((order: any) => order.status !== 'cancelled')
            .reduce((sum: number, order: any) => sum + (Number(order.total) || 0), 0),
        };
      })
  );
  customers.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  return c.json({ customers });
});

// Customer password emails can't be sent yet (no email service), so the admin can
// set a temporary password and send it to the customer on WhatsApp.
app.post('/make-server-afd25991/admin/customers/:id/temporary-password', async (c) => {
  const { authorized, error, status } = await requireAdmin(c.req.raw);
  if (!authorized) return c.json({ error }, status);
  const id = c.req.param('id');
  const { data, error: getError } = await supabase.auth.admin.getUserById(id);
  if (getError || !data.user) return c.json({ error: 'Customer not found' }, 404);
  if (isAdminUser(data.user)) return c.json({ error: 'Not for admin accounts' }, 403);

  const alphabet = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  const password = Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join('');
  const { error: updateError } = await supabase.auth.admin.updateUserById(id, { password });
  if (updateError) return c.json({ error: updateError.message }, 500);
  return c.json({ success: true, password });
});

app.delete('/make-server-afd25991/admin/customers/:id', async (c) => {
  const { authorized, error, status } = await requireAdmin(c.req.raw);
  if (!authorized) return c.json({ error }, status);
  const id = c.req.param('id');
  const { data, error: getError } = await supabase.auth.admin.getUserById(id);
  if (getError || !data.user) return c.json({ error: 'Customer not found' }, 404);
  if (isAdminUser(data.user)) return c.json({ error: 'Not for admin accounts' }, 403);
  await deleteCustomer(id);
  return c.json({ success: true });
});

// ============ PRODUCTS ROUTES ============

// Get all products (with optional store filter) - PUBLIC
app.get('/make-server-afd25991/products', async (c) => {
  try {
    const store = c.req.query('store'); // 'main' or 'lingerie'
    const prefix = store ? `products:${store}:` : 'products:';
    
    const products = await kv.getByPrefix(prefix);
    
    // Track page view
    await trackEvent('page_view', { page: 'products', store });
    
    return c.json({ products: (products || []).map(withPermanentMedia) });
  } catch (error) {
    console.log('Error fetching products:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Get single product - PUBLIC
app.get('/make-server-afd25991/products/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const product = await kv.get(id);
    
    if (!product) {
      return c.json({ error: 'Product not found' }, 404);
    }
    
    // Track product view
    await trackEvent('product_view', { productId: id, productName: product.name });
    
    return c.json({ product: withPermanentMedia(product) });
  } catch (error) {
    console.log('Error fetching product:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// 🔒 Create or update product (ADMIN ONLY)
app.post('/make-server-afd25991/products', async (c) => {
  try {
    const { authorized, error, status } = await requireAdmin(c.req.raw);
    if (!authorized) {
      return c.json({ error }, status);
    }

    const product = await c.req.json();
    
    // Validate required fields
    validateInput(product, ['name', 'price', 'category', 'store']);
    
    // Sanitize text fields
    if (product.name) product.name = sanitize(product.name);
    if (product.description) product.description = sanitize(product.description);
    
    const id = product.id || `products:${product.store}:${Date.now()}`;
    
    await kv.set(id, {
      ...product,
      id,
      updatedAt: new Date().toISOString()
    });
    
    // Track product creation
    await trackEvent('product_created', { productId: id, name: product.name });
    
    return c.json({ success: true, id });
  } catch (error) {
    console.log('Error creating/updating product:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// 🔒 Delete product (ADMIN ONLY)
app.delete('/make-server-afd25991/products/:id', async (c) => {
  try {
    const { authorized, error, status } = await requireAdmin(c.req.raw);
    if (!authorized) {
      return c.json({ error }, status);
    }

    const id = c.req.param('id');
    await kv.del(id);
    
    // Track product deletion
    await trackEvent('product_deleted', { productId: id });
    
    return c.json({ success: true });
  } catch (error) {
    console.log('Error deleting product:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// ============ CATEGORIES ROUTES ============

// Get categories - PUBLIC
app.get('/make-server-afd25991/categories/:store', async (c) => {
  try {
    const store = c.req.param('store');
    const categories = await kv.get(`categories:${store}`) || [];
    return c.json({ categories });
  } catch (error) {
    console.log('Error fetching categories:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// 🔒 Update categories (ADMIN ONLY)
app.post('/make-server-afd25991/categories/:store', async (c) => {
  try {
    const { authorized, error, status } = await requireAdmin(c.req.raw);
    if (!authorized) {
      return c.json({ error }, status);
    }

    const store = c.req.param('store');
    const { categories } = await c.req.json();
    
    await kv.set(`categories:${store}`, categories);
    return c.json({ success: true });
  } catch (error) {
    console.log('Error updating categories:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// ============ ORDERS ROUTES ============

// Create order - PUBLIC. Called when a customer sends their order on WhatsApp, so the
// shop has a record of it. If the customer is logged in, the order joins their account.
app.post('/make-server-afd25991/orders', async (c) => {
  try {
    if (!(await withinRateLimit(c.req.raw, 'order', 20))) return c.json({ error: TOO_MANY }, 429);
    const body = await c.req.json();

    const items = Array.isArray(body.items) ? body.items.slice(0, 50) : [];
    const cleanItems = items
      .map((item: any) => ({
        id: cleanText(item?.id, 80),
        name: cleanText(item?.name, 200),
        color: cleanText(item?.color, 60) || undefined,
        price: Math.max(0, Number(item?.price) || 0),
        quantity: Math.min(99, Math.max(1, Math.floor(Number(item?.quantity) || 1))),
      }))
      .filter((item: any) => item.name);
    if (cleanItems.length === 0) return c.json({ error: 'Order has no items' }, 400);

    const ref = typeof body.ref === 'string' && /^SK-[A-Z0-9]{4,12}$/.test(body.ref) ? body.ref : null;
    if (!ref) return c.json({ error: 'Invalid order reference' }, 400);

    const subtotal = cleanItems.reduce((sum: number, item: any) => sum + item.price * item.quantity, 0);
    const deliveryFee = Math.max(0, Number(body.deliveryFee) || 0);

    // A logged-in customer's token links the order to their account.
    const user = await getUser(c.req.raw);
    const linked = user && !isAdminUser(user);

    const id = `orders:${Date.now()}:${ref}`;
    const order = {
      id,
      ref,
      source: body.source === 'cart' ? 'cart' : 'checkout',
      status: 'pending',
      createdAt: new Date().toISOString(),
      customerName: cleanText(body.customerName, 80),
      phone: cleanPhone(body.phone),
      email: cleanText(body.email, 120),
      location: cleanText(body.location, 120),
      notes: cleanText(body.notes, 500),
      items: cleanItems,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      ...(linked ? { userId: user.id, accountEmail: user.email } : {}),
    };

    await kv.set(id, order);
    await trackEvent('order_created', { orderId: id, amount: order.total, items: cleanItems.length });

    return c.json({ success: true, orderId: id, ref });
  } catch (error) {
    console.log('Error creating order:', error);
    return c.json({ error: 'Could not save the order' }, 500);
  }
});

// 🔒 Get all orders (ADMIN ONLY)
app.get('/make-server-afd25991/orders', async (c) => {
  try {
    const { authorized, error, status } = await requireAdmin(c.req.raw);
    if (!authorized) {
      return c.json({ error }, status);
    }

    const orders = ((await kv.getByPrefix('orders:')) || []).sort((a: any, b: any) =>
      String(b.createdAt).localeCompare(String(a.createdAt))
    );
    return c.json({ orders });
  } catch (error) {
    console.log('Error fetching orders:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// 🔒 Update order status (ADMIN ONLY)
app.patch('/make-server-afd25991/orders/:id', async (c) => {
  try {
    const { authorized, error, status } = await requireAdmin(c.req.raw);
    if (!authorized) {
      return c.json({ error }, status);
    }

    const id = c.req.param('id');
    const body = await c.req.json();
    const order = await kv.get(id);
    
    if (!order) {
      return c.json({ error: 'Order not found' }, 404);
    }

    const STATUSES = ['pending', 'confirmed', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'];
    const updates: Record<string, string> = {};
    if (STATUSES.includes(body.status)) updates.status = body.status;
    if (typeof body.adminNote === 'string') updates.adminNote = cleanText(body.adminNote, 500);
    
    const updatedOrder = {
      ...order,
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(id, updatedOrder);
    
    // Track order update
    await trackEvent('order_updated', { orderId: id, status: updates.status });
    
    return c.json({ success: true });
  } catch (error) {
    console.log('Error updating order:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// ============ BLOG ROUTES ============

// Get all blog posts - PUBLIC
app.get('/make-server-afd25991/blog', async (c) => {
  try {
    const posts = await kv.getByPrefix('blog:');
    
    // Track blog page view
    await trackEvent('page_view', { page: 'blog' });
    
    return c.json({ posts: (posts || []).map(withPermanentMedia) });
  } catch (error) {
    console.log('Error fetching blog posts:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Get single blog post - PUBLIC
app.get('/make-server-afd25991/blog/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const post = await kv.get(`blog:${id}`);
    
    if (!post) {
      return c.json({ error: 'Post not found' }, 404);
    }
    
    // Track blog post view
    await trackEvent('blog_view', { postId: id, title: post.title });
    
    return c.json({ post: withPermanentMedia(post) });
  } catch (error) {
    console.log('Error fetching blog post:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// 🔒 Create or update blog post (ADMIN ONLY)
app.post('/make-server-afd25991/blog', async (c) => {
  try {
    const { authorized, error, status } = await requireAdmin(c.req.raw);
    if (!authorized) {
      return c.json({ error }, status);
    }

    const post = await c.req.json();
    
    // Validate required fields
    validateInput(post, ['title', 'content', 'category']);
    
    // Sanitize text fields
    if (post.title) post.title = sanitize(post.title);
    if (post.excerpt) post.excerpt = sanitize(post.excerpt);
    
    const id = post.id || `blog:${Date.now()}`;
    
    await kv.set(id, {
      ...post,
      id,
      likes: post.likes || 0,
      comments: post.comments || 0,
      updatedAt: new Date().toISOString()
    });
    
    // Track blog creation
    await trackEvent('blog_created', { postId: id, title: post.title });
    
    return c.json({ success: true, id });
  } catch (error) {
    console.log('Error creating/updating blog post:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// 🔒 Delete blog post (ADMIN ONLY)
app.delete('/make-server-afd25991/blog/:id', async (c) => {
  try {
    const { authorized, error, status } = await requireAdmin(c.req.raw);
    if (!authorized) {
      return c.json({ error }, status);
    }

    const id = c.req.param('id');
    await kv.del(`blog:${id}`);
    
    // Track blog deletion
    await trackEvent('blog_deleted', { postId: id });
    
    return c.json({ success: true });
  } catch (error) {
    console.log('Error deleting blog post:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// ============ IMAGE UPLOAD ROUTES ============

// 🔒 Upload profile picture (AUTHENTICATED USERS)
app.post('/make-server-afd25991/upload-profile-picture', async (c) => {
  try {
    const user = await getUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Authentication required' }, 401);
    }

    const formData = await c.req.formData();
    const file = formData.get('file') as File;
    const userId = formData.get('userId') as string;

    // Ensure user can only upload their own profile picture
    if (userId !== user.id) {
      return c.json({ error: 'Can only upload your own profile picture' }, 403);
    }

    if (!file || !userId) {
      return c.json({ error: 'File and userId required' }, 400);
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      return c.json({ error: 'Only image files allowed' }, 400);
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      return c.json({ error: 'File size must be less than 5MB' }, 400);
    }

    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}-${Date.now()}.${fileExt}`;
    const bucketName = 'make-afd25991-profile-pictures';

    // Convert file to ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from(bucketName)
      .upload(fileName, uint8Array, {
        contentType: file.type,
        upsert: true
      });

    if (error) {
      console.log('Error uploading profile picture:', error);
      return c.json({ error: error.message }, 500);
    }

    // Get signed URL (valid for 1 year)
    const { data: urlData } = await supabase.storage
      .from(bucketName)
      .createSignedUrl(fileName, 31536000);

    return c.json({ success: true, url: urlData?.signedUrl });
  } catch (error) {
    console.log('Error in profile picture upload:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// 🔒 Upload general image (ADMIN ONLY - for blog posts, products, etc.)
app.post('/make-server-afd25991/upload-image', async (c) => {
  try {
    const { authorized, error, status } = await requireAdmin(c.req.raw);
    if (!authorized) {
      return c.json({ error }, status);
    }

    const formData = await c.req.formData();
    const file = formData.get('file') as File;
    const type = formData.get('type') as string || 'general'; // blog, product, general

    if (!file) {
      return c.json({ error: 'File required' }, 400);
    }

    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/');
    if (!isImage && !isVideo) {
      return c.json({ error: 'Only image or video files allowed' }, 400);
    }

    const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
    if (file.size > maxBytes) {
      return c.json({ error: `File must be smaller than ${maxBytes / 1024 / 1024}MB` }, 400);
    }

    const fileExt = (file.name.split('.').pop() || (isVideo ? 'mp4' : 'jpg')).toLowerCase();
    const fileName = `${isVideo ? 'videos' : 'images'}/${type}-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from(MEDIA_BUCKET)
      .upload(fileName, new Uint8Array(await file.arrayBuffer()), {
        contentType: file.type,
        upsert: false,
        cacheControl: '31536000'
      });

    if (uploadError) {
      console.log('Error uploading media:', uploadError);
      return c.json({ error: uploadError.message }, 500);
    }

    return c.json({ success: true, url: publicMediaUrl(fileName), kind: isVideo ? 'video' : 'image' });
  } catch (error) {
    console.log('Error in image upload:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// ============ ANALYTICS & REPORTING ROUTES ============

// 🔒 Get analytics dashboard data (ADMIN ONLY)
app.get('/make-server-afd25991/analytics/dashboard', async (c) => {
  try {
    const { authorized, error, status } = await requireAdmin(c.req.raw);
    if (!authorized) {
      return c.json({ error }, status);
    }

    // Get date range (last 30 days)
    const days = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      days.push(date.toISOString().split('T')[0]);
    }

    // Fetch daily stats for last 30 days
    const dailyStatsKeys = days.map(day => `analytics:daily:${day}`);
    const dailyStats = await kv.mget(dailyStatsKeys);

    // Calculate totals
    let totalRevenue = 0;
    let totalOrders = 0;
    let totalPageViews = 0;
    let totalProductViews = 0;
    let totalSignups = 0;

    const chartData = days.map((day, index) => {
      const stats = dailyStats[index] || {
        date: day,
        pageViews: 0,
        productViews: 0,
        orders: 0,
        revenue: 0,
        signups: 0
      };

      totalRevenue += stats.revenue || 0;
      totalOrders += stats.orders || 0;
      totalPageViews += stats.pageViews || 0;
      totalProductViews += stats.productViews || 0;
      totalSignups += stats.signups || 0;

      return {
        date: day,
        revenue: stats.revenue || 0,
        orders: stats.orders || 0,
        pageViews: stats.pageViews || 0,
        productViews: stats.productViews || 0,
        signups: stats.signups || 0
      };
    });

    // Get today's stats
    const today = new Date().toISOString().split('T')[0];
    const todayStats = await kv.get(`analytics:daily:${today}`) || {
      pageViews: 0,
      productViews: 0,
      orders: 0,
      revenue: 0,
      signups: 0
    };

    // Get all orders and products for additional stats
    const allOrders = await kv.getByPrefix('orders:');
    const allProducts = await kv.getByPrefix('products:');

    return c.json({
      summary: {
        totalRevenue,
        totalOrders,
        totalPageViews,
        totalProductViews,
        totalSignups,
        averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
        conversionRate: totalPageViews > 0 ? (totalOrders / totalPageViews) * 100 : 0
      },
      today: todayStats,
      chartData,
      productCount: allProducts.length,
      pendingOrders: allOrders.filter(o => o.status === 'pending').length,
      completedOrders: allOrders.filter(o => o.status === 'completed').length
    });
  } catch (error) {
    console.log('Error fetching analytics:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// 🔒 Get sales report (ADMIN ONLY)
app.get('/make-server-afd25991/analytics/sales-report', async (c) => {
  try {
    const { authorized, error, status } = await requireAdmin(c.req.raw);
    if (!authorized) {
      return c.json({ error }, status);
    }

    const period = c.req.query('period') || '30'; // days
    const days = parseInt(period);

    // Get orders from the period
    const allOrders = await kv.getByPrefix('orders:');
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const filteredOrders = allOrders.filter(order => {
      const orderDate = new Date(order.createdAt);
      return orderDate >= cutoffDate;
    });

    // Calculate metrics
    const totalSales = filteredOrders.reduce((sum, order) => sum + (order.total || 0), 0);
    const averageOrderValue = filteredOrders.length > 0 ? totalSales / filteredOrders.length : 0;

    // Group by status
    const byStatus = filteredOrders.reduce((acc, order) => {
      const status = order.status || 'pending';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Top products (if order has items)
    const productSales = filteredOrders.reduce((acc, order) => {
      if (order.items) {
        order.items.forEach((item: any) => {
          if (!acc[item.id]) {
            acc[item.id] = {
              id: item.id,
              name: item.name,
              quantity: 0,
              revenue: 0
            };
          }
          acc[item.id].quantity += item.quantity || 1;
          acc[item.id].revenue += item.price * (item.quantity || 1);
        });
      }
      return acc;
    }, {} as Record<string, any>);

    const topProducts = Object.values(productSales)
      .sort((a: any, b: any) => b.revenue - a.revenue)
      .slice(0, 10);

    return c.json({
      period: `Last ${days} days`,
      totalOrders: filteredOrders.length,
      totalSales,
      averageOrderValue,
      byStatus,
      topProducts,
      orders: filteredOrders.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
    });
  } catch (error) {
    console.log('Error generating sales report:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// 🔒 Export data (ADMIN ONLY - for backups)
app.get('/make-server-afd25991/export/:type', async (c) => {
  try {
    const { authorized, error, status } = await requireAdmin(c.req.raw);
    if (!authorized) {
      return c.json({ error }, status);
    }

    const type = c.req.param('type'); // products, orders, blog, all
    let data: any = {};

    if (type === 'products' || type === 'all') {
      data.products = await kv.getByPrefix('products:');
    }
    if (type === 'orders' || type === 'all') {
      data.orders = await kv.getByPrefix('orders:');
    }
    if (type === 'blog' || type === 'all') {
      data.blog = await kv.getByPrefix('blog:');
    }
    if (type === 'analytics' || type === 'all') {
      const days = [];
      for (let i = 90; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        days.push(date.toISOString().split('T')[0]);
      }
      const analyticsKeys = days.map(day => `analytics:daily:${day}`);
      data.analytics = await kv.mget(analyticsKeys);
    }

    data.exportedAt = new Date().toISOString();
    data.version = '1.0';

    return c.json(data);
  } catch (error) {
    console.log('Error exporting data:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// ==================== PICKUP MTAANI ====================
// Proxies the Pickup Mtaani API so the API key never reaches the browser.
// Required secrets: PICKUP_MTAANI_API_KEY, PICKUP_MTAANI_SENDER_AGENT_ID
// (the Pickup Mtaani agent/shop where Sensual Kenya drops off parcels).
const PICKUP_MTAANI_BASE_URL =
  Deno.env.get('PICKUP_MTAANI_BASE_URL') ?? 'https://api.pickupmtaani.com/api/v1';

async function pickupMtaani(path: string, params: Record<string, string | undefined> = {}) {
  const apiKey = Deno.env.get('PICKUP_MTAANI_API_KEY');
  if (!apiKey) {
    throw new Error('PICKUP_MTAANI_API_KEY is not configured');
  }

  const url = new URL(PICKUP_MTAANI_BASE_URL + path);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') url.searchParams.set(key, value);
  }

  const response = await fetch(url, {
    headers: { apiKey, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(15000),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(body?.message || `Pickup Mtaani request failed (${response.status})`);
  }
  return body?.data ?? body;
}

function senderAgentId() {
  const id = Deno.env.get('PICKUP_MTAANI_SENDER_AGENT_ID');
  if (!id) throw new Error('PICKUP_MTAANI_SENDER_AGENT_ID is not configured');
  return id;
}

// Whether Pickup Mtaani is set up, so the storefront can hide the option until it is - PUBLIC
app.get('/make-server-afd25991/pickup-mtaani/status', (c) => {
  const enabled = !!Deno.env.get('PICKUP_MTAANI_API_KEY') && !!Deno.env.get('PICKUP_MTAANI_SENDER_AGENT_ID');
  return c.json({ enabled });
});

// List Pickup Mtaani agents (pickup points) - PUBLIC
app.get('/make-server-afd25991/pickup-mtaani/agents', async (c) => {
  try {
    const agents = await pickupMtaani('/agents', {
      searchKey: c.req.query('search'),
      locationId: c.req.query('locationId'),
    });
    return c.json({ agents: Array.isArray(agents) ? agents : [] });
  } catch (error) {
    console.log('Pickup Mtaani agents error:', error);
    return c.json({ error: String(error) }, 502);
  }
});

// List doorstep delivery destinations - PUBLIC
app.get('/make-server-afd25991/pickup-mtaani/doorstep-destinations', async (c) => {
  try {
    const destinations = await pickupMtaani('/locations/doorstep-destinations', {
      searchKey: c.req.query('search'),
      areaId: c.req.query('areaId'),
    });
    return c.json({ destinations: Array.isArray(destinations) ? destinations : [] });
  } catch (error) {
    console.log('Pickup Mtaani doorstep destinations error:', error);
    return c.json({ error: String(error) }, 502);
  }
});

// Delivery fee quote - PUBLIC
// ?type=agent&receiverAgentID=123  or  ?type=doorstep&doorstepDestinationID=456
app.get('/make-server-afd25991/pickup-mtaani/delivery-charge', async (c) => {
  try {
    const type = c.req.query('type');
    let result;
    if (type === 'agent') {
      const receiverAgentID = c.req.query('receiverAgentID');
      if (!receiverAgentID) return c.json({ error: 'receiverAgentID is required' }, 400);
      result = await pickupMtaani('/delivery-charge/agent-package', {
        senderAgentID: senderAgentId(),
        receiverAgentID,
      });
    } else if (type === 'doorstep') {
      const doorstepDestinationID = c.req.query('doorstepDestinationID');
      if (!doorstepDestinationID) return c.json({ error: 'doorstepDestinationID is required' }, 400);
      result = await pickupMtaani('/delivery-charge/doorstep-package', {
        senderAgentID: senderAgentId(),
        doorstepDestinationID,
      });
    } else {
      return c.json({ error: "type must be 'agent' or 'doorstep'" }, 400);
    }

    const price = Number(result?.price);
    if (!Number.isFinite(price)) {
      return c.json({ error: 'Pickup Mtaani returned no price' }, 502);
    }
    return c.json({ price });
  } catch (error) {
    console.log('Pickup Mtaani delivery charge error:', error);
    return c.json({ error: String(error) }, 502);
  }
});

// Health check endpoint - PUBLIC
app.get('/make-server-afd25991/health', (c) => {
  return c.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

Deno.serve(app.fetch);