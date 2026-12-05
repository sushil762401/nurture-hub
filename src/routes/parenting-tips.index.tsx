import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFooter, SiteHeader } from "@/components/services/SiteChrome";
import { SITE_URL } from "@/lib/services/countries";
import { formatPostDate, sortedPosts } from "@/lib/blog/posts";
import blogCSS from "../styles/pages/blog.css?raw";

export const Route = createFileRoute("/parenting-tips/")({
  head: () => {
    const title = "Parenting Tips | Nurture Hub";
    const description = "Gentle, practical parenting tips on calm, connection and conscious parenting from Nurture Hub.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
      ],
      links: [{ rel: "canonical", href: `${SITE_URL}/parenting-tips` }],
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
  component: BlogIndex,
});

function BlogIndex() {
  const posts = sortedPosts();
  return (
    <div className="nh-blog">
      <style>{blogCSS}</style>
      <SiteHeader active="blog" />
      <section className="nh-blog__hero">
        <div className="nh-blog__wrap">
          <span className="nh-blog__eyebrow">Blog</span>
          <h1>Parenting Tips</h1>
          <p>Gentle, practical ideas to help you parent with more calm, awareness and connection.</p>
        </div>
      </section>
      <div className="nh-blog__wrap">
        <div className="nh-blog__grid">
          {posts.map((p) => (
            <Link key={p.slug} to="/parenting-tips/$slug" params={{ slug: p.slug }} className="nh-blog__card">
              <img src={p.image} alt={p.imageAlt} loading="lazy" width="1792" height="1008" />
              <div className="nh-blog__card-body">
                <span className="nh-blog__meta">{formatPostDate(p.date)} · {p.readMinutes} min read</span>
                <h2>{p.title}</h2>
                <p>{p.excerpt}</p>
                <span className="nh-blog__more">Read more →</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
