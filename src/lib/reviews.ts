// Reviews shown on /reviews.
// To publish a review, add an entry to REVIEWS below — the page picks it up automatically.

export type Review = {
  /** Stable, unique id for the review. */
  id: string;
  /** Name shown to visitors, e.g. "Ananya R." */
  name: string;
  /** Optional place shown under the name, e.g. "Chennai, India". */
  location?: string;
  /** Whole stars from 1 to 5. */
  rating: number;
  /** Optional ISO date, e.g. "2026-11-18". */
  date?: string;
  /** The review text. */
  text: string;
};

// No reviews published yet. Add entries here when they arrive, e.g.
// { id: "r1", name: "Ananya R.", location: "Chennai, India", rating: 5, date: "2026-11-18", text: "..." }
export const REVIEWS: Review[] = [];

/** Total number of published reviews. */
export function reviewCount(reviews: Review[] = REVIEWS): number {
  return reviews.length;
}

/** Mean rating, or null when there is nothing to average. */
export function averageRating(reviews: Review[] = REVIEWS): number | null {
  if (reviews.length === 0) return null;
  const total = reviews.reduce((sum, r) => sum + r.rating, 0);
  return total / reviews.length;
}

/** How many reviews gave each star value, keyed 1..5. */
export function ratingCounts(reviews: Review[] = REVIEWS): Record<1 | 2 | 3 | 4 | 5, number> {
  const counts: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const r of reviews) {
    const star = Math.min(5, Math.max(1, Math.round(r.rating))) as 1 | 2 | 3 | 4 | 5;
    counts[star] += 1;
  }
  return counts;
}

/** Newest first, using the optional date; undated reviews keep their given order. */
export function sortedReviews(reviews: Review[] = REVIEWS): Review[] {
  return [...reviews].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
}
