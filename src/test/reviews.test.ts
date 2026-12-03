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
  it("publishes both three-week programme testimonials", () => {
    expect(REVIEWS).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: "Preity",
          title: "My Journey with Nurture Hub",
          programme: "It Starts With You – 3-Week Conscious Parenting Programme",
        }),
        expect.objectContaining({
          name: "Shobhana",
          title: "My Journey of Inner Growth and Conscious Parenting",
          programme: "It Starts With You – 3-Week Programme",
        }),
      ]),
    );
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

  it("counts unrated testimonials as reviews and excludes them from rating statistics", () => {
    const unrated = { id: "d", name: "D", text: "An unrated review." };
    const mixed = [...sample, unrated];
    expect(reviewCount(mixed)).toBe(4);
    expect(averageRating([unrated])).toBeNull();
    expect(averageRating(mixed)).toBe(averageRating(sample));
    expect(ratingCounts(mixed)).toEqual(ratingCounts(sample));
  });

  it("shows the newest dated review first", () => {
    expect(sortedReviews(sample).map((r) => r.id)).toEqual(["b", "a", "c"]);
  });
});
