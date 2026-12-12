import { createFileRoute } from "@tanstack/react-router";
import { SITE_URL, COUNTRY_CODES } from "@/lib/services/countries";
import { POSTS } from "@/lib/blog/posts";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () => {
        const paths = [
          "/",
          "/about-us",
          "/events",
          "/reviews",
          "/contact",
          "/parenting-tips",
          ...COUNTRY_CODES.map((code) => "/" + code + "/services"),
          ...POSTS.map((p) => "/parenting-tips/" + p.slug),
        ];
        return new Response(
          '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
            paths.map((path) => "<url><loc>" + SITE_URL + path + "</loc></url>").join("\n") +
            "\n</urlset>",
          { headers: { "Content-Type": "application/xml; charset=utf-8" } },
        );
      },
    },
  },
});
