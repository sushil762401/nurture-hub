import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteFooter, SiteHeader } from "@/components/services/SiteChrome";
import { CALENDLY_URL, SITE_URL } from "@/lib/services/countries";
import { findPost, formatPostDate } from "@/lib/blog/posts";
import blogCSS from "../styles/pages/blog.css?raw";

export const Route = createFileRoute("/parenting-tips/$slug")({
  loader: ({ params }) => {
    const post = findPost(params.slug);
    if (!post) throw notFound();
    return { slug: post.slug };
  },
  head: ({ loaderData, params }) => {
    const post = loaderData ? findPost(loaderData.slug) : undefined;
    if (!post) return { meta: [{ title: "Parenting Tips | Nurture Hub" }, { name: "robots", content: "noindex" }] };
    const title = `${post.title} | Nurture Hub`;
    return {
      meta: [
        { title },
        { name: "description", content: post.excerpt },
        { property: "og:title", content: title },
        { property: "og:description", content: post.excerpt },
        { property: "og:type", content: "article" },
      ],
      links: [{ rel: "canonical", href: `${SITE_URL}/parenting-tips/${params.slug}` }],
      scripts: [{
        type: "application/ld+json",
        children: JSON.stringify({ "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, datePublished: post.date, description: post.excerpt, author: { "@type": "Person", name: post.author ?? "Sashi" } }).replace(/</g, "\\u003c"),
      }],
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
  component: PostPage,
  notFoundComponent: () => (
    <div className="nh-post"><h1>Post not found</h1><Link to="/parenting-tips">Back to Parenting Tips</Link></div>
  ),
  errorComponent: () => (
    <div className="nh-post"><h1>Something went wrong</h1><Link to="/parenting-tips">Back to Parenting Tips</Link></div>
  ),
});

function PostPage() {
  const { slug } = Route.useLoaderData();
  const post = findPost(slug)!;
  return (
    <div className="nh-blog">
      <style>{blogCSS}</style>
      <SiteHeader active="blog" />
      <article className="nh-post">
        <Link to="/parenting-tips" className="nh-post__back">← Parenting Tips</Link>
        <h1>{post.title}</h1>
        {post.subtitle && <p className="nh-post__subtitle">{post.subtitle}</p>}
        <span className="nh-blog__meta">{formatPostDate(post.date)} · {post.readMinutes} min read · By {post.author ?? "Sashi"}{post.category && " · " + post.category}</span>
        {Array.isArray(post.body) && (
          <img className="nh-post__cover" src={post.image} alt={post.imageAlt} width="1792" height="1008" />
        )}
        <div className="nh-post__body">
          {Array.isArray(post.body) ? post.body.map((b, i) =>
            "h" in b ? <h2 key={i}>{b.h}</h2>
            : "ul" in b ? <ul key={i}>{b.ul.map((li,j) => <li key={j}>{li}</li>)}</ul>
            : "ol" in b ? <ol key={i}>{b.ol.map((li,j) => <li key={j}>{li}</li>)}</ol>
            : "quote" in b ? <blockquote key={i}>{b.quote}</blockquote>
            : <p key={i}>{b.p}</p>,
          ) : post.body}
        </div>
        <div className="nh-post__cta">
          <h2>Ready for a calmer home?</h2>
          <a className="nh-post__btn" href={CALENDLY_URL} target="_blank" rel="noreferrer">Book a free clarity call</a>
        </div>
      </article>
      <SiteFooter />
    </div>
  );
}
