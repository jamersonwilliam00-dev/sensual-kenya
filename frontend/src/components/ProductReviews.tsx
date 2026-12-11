import { useEffect, useState } from 'react';
import { BadgeCheck, MessageSquarePlus, Star } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Stars } from './Stars';
import type { Customer } from '../lib/account';
import { loadMyReview, loadReviews, privateName, submitReview, type Review, type ReviewSummary } from '../lib/reviews';

interface ProductReviewsProps {
  productId: string;
  customer: Customer | null;
  onShowAuth: () => void;
  /** Lets the page add the rating to Google's product details. */
  onSummary?: (summary: ReviewSummary) => void;
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' });

export function ProductReviews({ productId, customer, onShowAuth, onSummary }: ProductReviewsProps) {
  const [summary, setSummary] = useState<ReviewSummary | null>(null);
  const [mine, setMine] = useState<Review | null>(null);
  const [writing, setWriting] = useState(false);

  useEffect(() => {
    let active = true;
    loadReviews(productId)
      .then((data) => {
        if (!active) return;
        setSummary(data);
        onSummary?.(data);
      })
      .catch(() => active && setSummary({ reviews: [], count: 0, average: 0 }));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  useEffect(() => {
    if (!customer) {
      setMine(null);
      return;
    }
    loadMyReview(productId).then(setMine).catch(() => setMine(null));
  }, [productId, customer]);

  const startWriting = () => {
    if (!customer) {
      toast.info('Log in or create an account to write a review. Only the name you choose is shown.');
      onShowAuth();
      return;
    }
    setWriting(true);
  };

  const count = summary?.count ?? 0;

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="mt-16">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="reviews-title" className="mb-1">
            Customer reviews
          </h2>
          {count > 0 ? (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Stars rating={summary!.average} />
              <span>
                <span className="font-semibold text-foreground">{summary!.average.toFixed(1)}</span> out of 5 ·{' '}
                {count} {count === 1 ? 'review' : 'reviews'}
              </span>
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">No reviews yet. Bought this? Be the first to share.</p>
          )}
        </div>
        {!writing && (
          <Button variant="outline" onClick={startWriting} className="gap-2">
            <MessageSquarePlus className="h-4 w-4" />
            {mine ? 'Edit your review' : 'Write a review'}
          </Button>
        )}
      </div>

      {mine && !writing && mine.status !== 'approved' && (
        <p className="mb-6 rounded-xl border bg-muted/40 p-4 text-sm text-muted-foreground">
          {mine.status === 'pending'
            ? 'Thank you! Your review is waiting for approval and will appear here soon.'
            : 'Your review was not published. You can edit it and send it again.'}
        </p>
      )}

      {writing && customer && (
        <ReviewForm
          productId={productId}
          customer={customer}
          existing={mine}
          onCancel={() => setWriting(false)}
          onSaved={(review) => {
            setMine(review);
            setWriting(false);
          }}
        />
      )}

      {count > 0 && (
        <ul className="grid gap-4 md:grid-cols-2">
          {summary!.reviews.map((review) => (
            <li key={review.id} className="rounded-2xl border bg-card p-5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <Stars rating={review.rating} size={14} />
                <span className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</span>
              </div>
              <p className="mb-3 whitespace-pre-line text-sm leading-relaxed">{review.comment}</p>
              <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">{review.name}</span>
                {review.location && <span>· {review.location}</span>}
                {review.verified && (
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <BadgeCheck className="h-3.5 w-3.5" /> Verified buyer
                  </span>
                )}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ReviewForm({
  productId,
  customer,
  existing,
  onCancel,
  onSaved,
}: {
  productId: string;
  customer: Customer;
  existing: Review | null;
  onCancel: () => void;
  onSaved: (review: Review) => void;
}) {
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [hover, setHover] = useState(0);
  const [name, setName] = useState(existing?.name ?? privateName(customer.profile.name));
  const [location, setLocation] = useState(existing?.location ?? '');
  const [comment, setComment] = useState(existing?.comment ?? '');
  const [saving, setSaving] = useState(false);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!rating) return toast.error('Please choose 1 to 5 stars');
    setSaving(true);
    try {
      const { review } = await submitReview({ productId, rating, name, location, comment });
      toast.success('Thank you! Your review will appear once approved.');
      onSaved(review);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not save your review');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="mb-8 space-y-4 rounded-2xl border bg-card p-5">
      <div>
        <p className="mb-2 text-sm font-medium">Your rating</p>
        <div className="flex gap-1" role="radiogroup" aria-label="Rating" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={rating === n}
              aria-label={`${n} star${n > 1 ? 's' : ''}`}
              onClick={() => setRating(n)}
              onMouseEnter={() => setHover(n)}
              className="rounded p-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
            >
              <Star
                className={`h-7 w-7 ${(hover || rating) >= n ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/40'}`}
              />
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Name to show</span>
          <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="e.g. Wanjiru K. or W.K." required />
          <span className="mt-1 block text-xs text-muted-foreground">Use initials if you prefer. Your email is never shown.</span>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Town (optional)</span>
          <Input value={location} onChange={(e) => setLocation(e.target.value)} maxLength={40} placeholder="e.g. Nairobi" />
        </label>
      </div>

      <label className="block text-sm">
        <span className="mb-1 block font-medium">Your review</span>
        <Textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={1000}
          rows={4}
          placeholder="How was the product, the packaging and the delivery?"
          required
        />
      </label>

      <p className="text-xs text-muted-foreground">Reviews are checked by our team before they appear.</p>
      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>
          {saving ? 'Sending…' : existing ? 'Update review' : 'Send review'}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
