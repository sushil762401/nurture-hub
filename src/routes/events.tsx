import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown, ArrowUpRight, CalendarDays, Clock3, Video } from "lucide-react";
import momsCornerPoster from "@/assets/events/moms-corner.webp";
import screenTimePoster from "@/assets/events/screen-time-without-scream-time.webp";
import itStartsWithYouPoster from "@/assets/events/it-starts-with-you.webp";
import { SiteFooter, SiteHeader } from "@/components/services/SiteChrome";
import { SITE_URL } from "@/lib/services/countries";
import { whatsappLink } from "@/lib/whatsapp";
import eventsCSS from "../styles/pages/events.css?raw";

const title = "Events | Nurture Hub";
const description =
  "Find dates for Mom’s Corner and parenting webinars with Nurture Hub, and explore past sessions.";

export const Route = createFileRoute("/events")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/events` }],
  }),
  component: EventsPage,
});

const pastWebinars = [
  {
    name: "Screen Time Without Scream Time",
    format: "Free webinar",
    recap:
      "Parents joined Shaini and Sashi to talk about healthier screen habits and how to respond when screen time ends. About 130 people registered through WhatsApp, and around 35 attended.",
    poster: screenTimePoster,
    width: 174,
    height: 218,
    alt: "Screen Time Without Scream Time flyer with presenters Shaini and Sashi",
  },
  {
    name: "It Starts With You",
    format: "Paid webinar",
    recap:
      "Sashi Krishnan introduced parents to the three-week journey from control to connection, starting with the changes they can make at home. Around 20 people registered through WhatsApp, and two parents signed up.",
    poster: itStartsWithYouPoster,
    width: 1358,
    height: 1920,
    alt: "It Starts With You flyer featuring Sashi Krishnan",
  },
];

function EventEnquiry({ event }: { event: string }) {
  return (
    <a
      className="nh-events__enquiry"
      href={whatsappLink(
        `Hi Nurture Hub! I'd like to know more about ${event}. Could you share the session details?`,
      )}
      aria-label={`Ask about ${event} on WhatsApp`}
    >
      Ask on WhatsApp <ArrowUpRight size={16} aria-hidden="true" />
    </a>
  );
}

function EventsPage() {
  return (
    <>
      <style>{eventsCSS}</style>
      <SiteHeader active="events" />
      <main className="nh-events">
        <div className="nh-events__wrap">
          <header className="nh-events__intro">
            <div>
              <h1>Events</h1>
              <p>Parenting circles and webinars. All timings are in India Standard Time (IST, UTC+5:30).</p>
            </div>
            <a href="#past-webinars">
              Past webinars <ArrowDown size={16} aria-hidden="true" />
            </a>
          </header>

          <section aria-label="Event calendar">
            <article className="nh-events__feature">
              <div className="nh-events__feature-copy">
                <p className="nh-events__date">
                  <CalendarDays size={18} aria-hidden="true" />
                  <span>
                    Starts <time dateTime="2026-12-19">Saturday, 19 December 2026</time>
                  </span>
                </p>
                <h2>Mom’s Corner</h2>
                <p className="nh-events__summary">
                  An ongoing online circle for up to ten parents. Bring a challenge from your week,
                  share your story, and listen to other parents in a small, supportive group.
                </p>
                <ul className="nh-events__details">
                  <li>
                    <Clock3 size={17} aria-hidden="true" /> Every other Saturday, 2:00–3:30 pm IST
                  </li>
                  <li>
                    <Video size={18} aria-hidden="true" /> Online
                  </li>
                </ul>
                <EventEnquiry event="Mom’s Corner" />
              </div>
              <div className="nh-events__feature-art">
                <img
                  src={momsCornerPoster}
                  width={335}
                  height={367}
                  alt="Mom’s Corner invitation showing parents talking around a table"
                />
              </div>
            </article>

            <article className="nh-events__session">
              <div>
                <p className="nh-events__date">
                  <CalendarDays size={18} aria-hidden="true" />
                  <time dateTime="2027-01-16">Saturday, 16 January 2027</time>
                </p>
                <h2>Stop Blaming and Start Connecting</h2>
                <p className="nh-events__details">Webinar · 2:00–3:30 pm IST</p>
              </div>
              <EventEnquiry event="Stop Blaming and Start Connecting" />
            </article>
          </section>

          <section id="past-webinars" className="nh-events__archive" aria-labelledby="past-heading">
            <h2 id="past-heading">Past webinars</h2>
            <div className="nh-events__past-grid">
              {pastWebinars.map((webinar) => (
                <article className="nh-events__past" key={webinar.name}>
                  <a
                    className="nh-events__flyer"
                    href={webinar.poster}
                    aria-label={`View the ${webinar.name} flyer`}
                  >
                    <img
                      src={webinar.poster}
                      alt={webinar.alt}
                      width={webinar.width}
                      height={webinar.height}
                      loading="lazy"
                    />
                    <span>
                      View flyer <ArrowUpRight size={13} aria-hidden="true" />
                    </span>
                  </a>
                  <div>
                    <p className="nh-events__format">{webinar.format}</p>
                    <h3>{webinar.name}</h3>
                    <p>{webinar.recap}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
