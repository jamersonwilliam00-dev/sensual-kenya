import { useEffect, useMemo, useState } from 'react';
import { BadgeCheck, Check, EyeOff, MessageSquare, RefreshCw, Trash2 } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { Stars } from '../Stars';
import { API } from '../../lib/account';
import type { AdminReview } from '../../lib/reviews';

const FILTERS = [
  { value: 'pending', label: 'Waiting' },
  { value: 'approved', label: 'Published' },
  { value: 'rejected', label: 'Hidden' },
  { value: 'all', label: 'All' },
] as const;

const date = (iso: string) => new Date(iso).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' });

export function AdminReviews({ accessToken }: { accessToken: string }) {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['value']>('pending');

  const call = async (path: string, init: RequestInit = {}) => {
    const res = await fetch(`${API}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Something went wrong');
    return data;
  };

  const load = async () => {
    setLoading(true);
    try {
      setReviews((await call('/admin/reviews')).reviews ?? []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not load reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setStatus = async (review: AdminReview, status: AdminReview['status']) => {
    try {
      await call('/admin/reviews', { method: 'PATCH', body: JSON.stringify({ id: review.id, status }) });
      setReviews((list) => list.map((r) => (r.id === review.id ? { ...r, status } : r)));
      toast.success(status === 'approved' ? 'Review published' : 'Review hidden');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not update the review');
    }
  };

  const remove = async (review: AdminReview) => {
    if (!window.confirm(`Delete this review by ${review.name} for good?`)) return;
    try {
      await call(`/admin/reviews?id=${encodeURIComponent(review.id)}`, { method: 'DELETE' });
      setReviews((list) => list.filter((r) => r.id !== review.id));
      toast.success('Review deleted');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not delete the review');
    }
  };

  const counts = useMemo(() => {
    const result: Record<string, number> = { all: reviews.length };
    for (const review of reviews) result[review.status] = (result[review.status] ?? 0) + 1;
    return result;
  }, [reviews]);

  const shown = filter === 'all' ? reviews : reviews.filter((review) => review.status === filter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            Reviews
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            New reviews wait here until you publish them. Customers only see the name they chose, never their email.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={load} disabled={loading} className="gap-2">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map(({ value, label }) => (
          <Button key={value} size="sm" variant={filter === value ? 'default' : 'outline'} onClick={() => setFilter(value)}>
            {label} ({counts[value] ?? 0})
          </Button>
        ))}
      </div>

      {!loading && shown.length === 0 && (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            {filter === 'pending' ? 'No reviews waiting for approval.' : 'No reviews here yet.'}
          </CardContent>
        </Card>
      )}

      {shown.map((review) => (
        <Card key={review.id}>
          <CardContent className="space-y-3 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium">{review.productName}</p>
                <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                  <Stars rating={review.rating} size={14} />
                  <span>
                    {review.name}
                    {review.location ? ` · ${review.location}` : ''} · {date(review.createdAt)}
                  </span>
                  {review.verified && (
                    <span className="inline-flex items-center gap-1 text-emerald-600">
                      <BadgeCheck className="h-3.5 w-3.5" /> Bought it
                    </span>
                  )}
                </p>
                {review.email && <p className="text-xs text-muted-foreground">Account: {review.email}</p>}
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  review.status === 'approved'
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                    : review.status === 'rejected'
                      ? 'bg-muted text-muted-foreground'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                }`}
              >
                {review.status === 'approved' ? 'Published' : review.status === 'rejected' ? 'Hidden' : 'Waiting'}
              </span>
            </div>
            <p className="whitespace-pre-line text-sm">{review.comment}</p>
            <div className="flex flex-wrap gap-2">
              {review.status !== 'approved' && (
                <Button size="sm" className="gap-1" onClick={() => setStatus(review, 'approved')}>
                  <Check className="h-4 w-4" /> Publish
                </Button>
              )}
              {review.status !== 'rejected' && (
                <Button size="sm" variant="outline" className="gap-1" onClick={() => setStatus(review, 'rejected')}>
                  <EyeOff className="h-4 w-4" /> Hide
                </Button>
              )}
              <Button size="sm" variant="ghost" className="gap-1 text-destructive" onClick={() => remove(review)}>
                <Trash2 className="h-4 w-4" /> Delete
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
