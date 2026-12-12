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
  {
    id: "kirthy-vijakumar",
    name: "Kirthy Vijayakumar",
    programme: "Mindful Eating & Body Awareness Journey",
    photo: {
      src: kirthyPhoto,
      alt: "Two women smiling together on a tree-lined street.",
      width: 1179,
      height: 1471,
    },
    text: `My journey with Sashi began when I decided to become more aware of my body, understand my eating habits and make more conscious choices about my health and well-being.

Before this journey, I knew that eating healthily was important, but I didn't fully understand the role nutrition played in my overall well-being or how my everyday food choices affected my body.

As I progressed through this journey, I began looking at food differently. I learned to pay closer attention to my body's needs, become more mindful of what I eat and recognise the importance of setting healthy boundaries around my eating habits.

What made this experience truly meaningful was that the awareness stayed with me. Even today, I find myself thinking more consciously about my food choices, listening to my body and being more mindful of my daily habits.

I realised that a healthier lifestyle isn't about following strict rules or making drastic changes. It begins with understanding your body, recognising what it needs and making small, conscious choices consistently.

I truly appreciate Sashi for her knowledge, guidance and encouragement throughout this journey. Her approach helped me look beyond food itself and understand the importance of taking responsibility for my own health and well-being.

I am grateful to have been part of this journey with Nurture Hub. It has helped me develop a more mindful relationship with food, a greater awareness of my body and a renewed commitment to my well-being.

Thank you, Sashi, for helping me realise that lasting change begins with awareness and conscious choices.

KIRTHY`,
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
