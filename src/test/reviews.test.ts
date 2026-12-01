import { describe, expect, it } from "vitest";
import {
  REVIEWS,
  averageRating,
  ratingCounts,
  reviewCount,
  sortedReviews,
  type Review,
} from "@/lib/reviews";

const sample: Review[] = [
  { id: "a", name: "A", rating: 5, date: "2026-11-02", text: "Kind and practical." },
  { id: "b", name: "B", rating: 4, date: "2026-12-01", text: "Worth it." },
  { id: "c", name: "C", rating: 5, text: "No date here." },
];

describe("reviews page data", () => {
  it("starts with no reviews published", () => {
    expect(REVIEWS).toEqual([]);
    expect(reviewCount()).toBe(0);
  });

  it("has no average and no star counts while there are no reviews", () => {
    expect(averageRating([])).toBeNull();
    expect(ratingCounts([])).toEqual({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 });
  });

  it("averages ratings and counts stars once reviews exist", () => {
    expect(reviewCount(sample)).toBe(3);
    expect(averageRating(sample)).toBeCloseTo(4.667, 2);
    expect(ratingCounts(sample)).toEqual({ 1: 0, 2: 0, 3: 0, 4: 1, 5: 2 });
  });

  it("shows the newest dated review first", () => {
    expect(sortedReviews(sample).map((r) => r.id)).toEqual(["b", "a", "c"]);
  });
});
