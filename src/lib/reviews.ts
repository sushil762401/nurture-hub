import kirthyPhoto from "@/assets/reviews/kirthy-vijakumar.jpg";

// Reviews shown on /reviews.
// To publish a review, add an entry to REVIEWS below — the page picks it up automatically.

export type Review = {
  /** Stable, unique id for the review. */
  id: string;
  /** Name shown to visitors, e.g. "Ananya R." */
  name: string;
  title?: string;
  programme?: string;
  photo?: { src: string; alt: string; width: number; height: number };
  /** Optional place shown under the name, e.g. "Chennai, India". */
  location?: string;
  /** Whole stars from 1 to 5, when supplied by the reviewer. */
  rating?: number;
  /** Optional ISO date, e.g. "2026-11-18". */
  date?: string;
  /** The review text, with paragraphs separated by blank lines. */
  text: string;
};

export const REVIEWS: Review[] = [
  {
    id: "kirthy-vijakumar",
    name: "Kirthy Vijakumar",
    title: "My Journey with Nurture Hub",
    programme: "Two-Week Nutritional Coaching Programme",
    photo: {
      src: kirthyPhoto,
      alt: "Two women smiling together on a tree-lined street.",
      width: 1179,
      height: 1471,
    },
    text: `My journey with madam Sashi began when I decided to attend a two-week nutritional coaching programme with Coach Sashi.

Before joining the programme, I didn’t have much awareness of nutrition or how important it was to make conscious choices about what I eat. I knew that eating healthily was important, but I didn’t fully understand the impact of nutrition on my overall well-being.

Throughout the two weeks, I gained valuable knowledge about nutrition and started looking at food differently. The programme helped me become more conscious of my eating habits, understand the importance of making healthier food choices and pay closer attention to what I consume.

What made this experience meaningful was that the awareness didn’t end when the two-week programme ended. Even until today, I find myself being more conscious about nutrition and the choices I make in my daily life.

It may have been just two weeks of coaching, but the knowledge and awareness I gained have stayed with me. I realised that developing healthier habits starts with understanding what our body needs and making small, conscious changes every day.

I truly appreciate Coach Sashi for sharing her knowledge, guidance and encouragement throughout the programme. Her approach made learning about nutrition more meaningful and helped me see the importance of taking responsibility for my own well-being.

I am grateful to have been part of this journey with Nurture Hub. It was not just a two-week learning experience, but the beginning of a more conscious relationship with food and nutrition.

Thank you, Coach Sashi, for helping me understand that a healthier lifestyle begins with awareness and small steps towards change.`,
  },
  {
    id: "preity",
    name: "Preity",
    title: "My Journey with Nurture Hub",
    programme: "It Starts With You – 3-Week Conscious Parenting Programme",
    text: `I first attended Coach Sashi's It Starts With You webinar, and something about her approach to parenting resonated with me. I decided to take the next step and enrol in her three-week programme.

One of the most valuable aspects of this journey was the support I received from Sashi. Her patience, understanding and constant encouragement made a real difference.

A practice that particularly helped me was writing morning affirmations. I also began learning to pause before reacting to situations with my child.

I am now consciously practising this pause and trying to respond from within rather than reacting automatically.

My child's behaviour hasn't changed completely, and he still does many of the things he always did. However, there are moments when I notice that he listens, and that itself feels encouraging.

I know I still have more to practise, particularly pausing and having meaningful discussions with my child. This is a journey, and I am learning along the way.

What I appreciated most about Sashi was her ability to understand me without judging me. She never gave up on me. Even when I felt stuck or shut down, she knew how to gently push me forward.

I felt supported, understood and connected throughout the programme.

As I shared in my feedback:

“Someone who would push when I'm shut. That is what I got from Mrs Sashi. So much love and understanding.”

I would absolutely recommend this programme to other parents – as many as I can!

I am grateful to have met Sashi and to have been part of this journey. I appreciate her beautiful nature, her patience and the genuine care she brings to her work.

Thank you, Sashi, for reminding me that parenting transformation begins with me.

— Preity`,
  },
  {
    id: "shobhana",
    name: "Shobhana",
    title: "My Journey of Inner Growth and Conscious Parenting",
    programme: "It Starts With You – 3-Week Programme",
    text: `I joined Sashi's three-week programme with the intention of working on my inner self and understanding how to navigate the challenges of parenting children in today's world.

The programme offered me several valuable insights that I want to continue incorporating into my daily life.

Some of my key takeaways were developing an attitude of gratitude, shifting my mindset to look at situations from a different perspective, focusing on daily personal growth and learning to manage my emotions in different situations.

One message that particularly stayed with me was Sashi's emphasis that when we bring about changes within ourselves, our outer environment and relationships begin to transform as well.

What I appreciated most was not just the programme itself, but also Sashi's continued care and follow-ups even after the programme concluded. Her genuine concern, encouragement and commitment to supporting us made the experience even more meaningful.

It was a wonderful journey of self-discovery and learning, and I would wholeheartedly recommend this programme.

The programme is truly worth joining, especially with a coach as inspiring, caring and amazing as Sashi!`,
  },
];

/** Total number of published reviews. */
export function reviewCount(reviews: Review[] = REVIEWS): number {
  return reviews.length;
}

/** Mean rating, or null when there is nothing to average. */
export function averageRating(reviews: Review[] = REVIEWS): number | null {
  const ratings = reviews.map((review) => review.rating).filter((rating) => rating !== undefined);
  if (ratings.length === 0) return null;
  return ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;
}

/** How many reviews gave each star value, keyed 1..5. */
export function ratingCounts(reviews: Review[] = REVIEWS): Record<1 | 2 | 3 | 4 | 5, number> {
  const counts: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const r of reviews) {
    if (r.rating === undefined) continue;
    const star = Math.min(5, Math.max(1, Math.round(r.rating))) as 1 | 2 | 3 | 4 | 5;
    counts[star] += 1;
  }
  return counts;
}

/** Newest first, using the optional date; undated reviews keep their given order. */
export function sortedReviews(reviews: Review[] = REVIEWS): Review[] {
  return [...reviews].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
}
