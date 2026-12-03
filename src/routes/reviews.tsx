import { createFileRoute } from "@tanstack/react-router";
import { Star } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/services/SiteChrome";
import { WhatsAppCta } from "@/components/WhatsApp";
import { WHATSAPP_MESSAGES } from "@/lib/whatsapp";
import { REVIEWS, averageRating, reviewCount, sortedReviews } from "@/lib/reviews";
import { SITE_URL } from "@/lib/services/countries";
import reviewsCSS from "../styles/pages/reviews.css?raw";

const BOOKING_URL = "https://calendly.com/sashi-adler92/30min";

export const Route = createFileRoute("/reviews")({
  head: () => {
    const title = "Reviews | Nurture Hub Parenting Coaching";
    const description =
      "Read what families say about their conscious parenting journey with Nurture Hub.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: `${SITE_URL}/reviews` }],
    };
  },
  staticData: {
    importedDocument: {
      html: { "lang": "en-US" },
      body: {
        "className":
          "page footer-on-bottom hide-focus-outline content-title-style-above content-style-boxed kadence-elementor-colors",
        "data-elementor-device-mode": "desktop",
      },
    },
  },
  component: ReviewsPage,
});

function Stars({ rating }: { rating: number }) {
  const rounded = Math.round(rating);
  return (
    <span className="nh-rev__stars" aria-label={`${rounded} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={16}
          aria-hidden="true"
          fill={n <= rounded ? "currentColor" : "none"}
          strokeWidth={1.6}
        />
      ))}
    </span>
  );
}

function ReviewsPage() {
  const reviews = sortedReviews(REVIEWS);
  const total = reviewCount(reviews);
  const average = averageRating(reviews);

  return (
    <div className="nh-rev">
      <style>{reviewsCSS}</style>
      <SiteHeader active="reviews" />

      <section className="nh-rev__hero">
        <div className="nh-rev__wrap">
          <span className="nh-rev__eyebrow">Reviews</span>
          <h1>
            What families <em>say</em>
          </h1>
          <p>
            Honest words from parents who have walked the journey with Nurture Hub — from the
            first clarity call to the changes they see at home.
          </p>
        </div>
      </section>

      <section className="nh-rev__section">
        <div className="nh-rev__wrap">
          {total === 0 ? (
            <div className="nh-rev__empty">
              <span className="nh-rev__empty-icon" aria-hidden="true">
                <Star size={30} strokeWidth={1.6} />
              </span>
              <h2>No reviews yet</h2>
              <p>
                We're just getting started. Reviews from families we've worked with will appear
                here as they come in.
              </p>
              <div className="nh-rev__actions">
                <WhatsAppCta label="Share your experience" message={WHATSAPP_MESSAGES.general} />
                <a className="nh-rev__btn" href={BOOKING_URL} target="_blank" rel="noreferrer">
                  Book a discovery call
                </a>
              </div>
              <p className="nh-rev__note">
                Already supported by Nurture Hub? Your words help another family find their way.
              </p>
            </div>
          ) : (
            <>
              <div className="nh-rev__summary">
                {average !== null && (
                  <div className="nh-rev__stat">
                    <b>{average.toFixed(1)}</b>
                    <span>average rating</span>
                  </div>
                )}
                <div className="nh-rev__stat">
                  <b>{total}</b>
                  <span>{total === 1 ? "review" : "reviews"}</span>
                </div>
              </div>
              <div className="nh-rev__grid">
                {reviews.map((review) => (
                  <article className="nh-rev__card" key={review.id}>
                    <header>
                      <div className="nh-rev__who">
                        <strong>{review.name}</strong>
                        {review.location ? <span>{review.location}</span> : null}
                        {review.programme && <span>{review.programme}</span>}
                      </div>
                      {review.rating !== undefined && <Stars rating={review.rating} />}
                    </header>
                    {review.title && (
                      <p>
                        <strong>{review.title}</strong>
                      </p>
                    )}
                    {review.text.split("\n\n").map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
