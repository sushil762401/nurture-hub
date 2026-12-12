import { z } from "zod";
import data from "./library.json";
import type { Block } from "./posts";

const required = z.string().trim().min(1);
const metadata = z
  .object({
    slug: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens.")
      .max(150),
    title: required,
    date: z.iso.date(),
    readMinutes: z.number().int().positive(),
  })
  .strict();
export const coverPath = (id: string) => "/blog-covers/" + id + ".jpg";
export const articleSchema = metadata.extend({
  cover: z
    .object({ id: z.string().regex(/^[0-9a-f]{40}$/), alt: z.string().max(250) })
    .strict()
    .optional(),
  author: required,
  category: required,
  excerpt: required,
  disclaimer: z.string(),
  takeaways: z.array(required),
  faqs: z.array(z.object({ question: required, answer: required }).strict()),
  sections: z
    .array(
      z
        .object({
          heading: z.string(),
          items: z.array(z.object({ type: z.enum(["p", "ul", "ol"]), text: required }).strict()),
        })
        .strict(),
    )
    .min(1)
    .refine((s) => s.some((x) => x.items.length), "Include body text in at least one section."),
});
export type Article = z.infer<typeof articleSchema>;
export const librarySchema = z
  .object({
    originals: z.array(metadata),
    uploaded: z.array(articleSchema),
    hidden: z.array(metadata.shape.slug),
  })
  .strict()
  .refine(
    (l) =>
      [l.originals, l.uploaded].every(
        (list) => new Set(list.map((p) => p.slug)).size === list.length,
      ) && !l.uploaded.some((p) => l.hidden.includes(p.slug)),
  );
export type Library = z.infer<typeof librarySchema>;
export const library = librarySchema.parse(data);

export function visible<T extends { slug: string }>(originals: T[], l: Library): (T | Article)[] {
  const excluded = new Set([...l.hidden, ...l.uploaded.map((a) => a.slug)]);
  return [...l.uploaded, ...originals.filter((a) => !excluded.has(a.slug))];
}
export function change(l: Library, slug: string, article?: Article): Library {
  const uploaded = l.uploaded.filter((a) => a.slug !== slug);
  const hidden = l.hidden.filter((s) => s !== slug);
  if (article) uploaded.unshift(article);
  else if (l.originals.some((p) => p.slug === slug)) hidden.push(slug);
  return librarySchema.parse({ ...l, uploaded, hidden });
}
export function blocks(article: Article) {
  const out: Block[] = [];
  for (const section of article.sections) {
    if (section.heading) out.push({ h: section.heading });
    let list: string[] = [];
    let previous = "";
    for (const item of section.items) {
      if (item.type === "p") out.push({ p: item.text });
      else {
        if (previous !== item.type) {
          list = [];
          out.push(item.type === "ul" ? { ul: list } : { ol: list });
        }
        list.push(item.text);
      }
      previous = item.type;
    }
  }
  if (article.takeaways.length) out.push({ h: "Key Takeaways" }, { ul: article.takeaways });
  if (article.faqs.length) out.push({ h: "Frequently Asked Questions" });
  for (const faq of article.faqs)
    out.push({ h: faq.question }, ...faq.answer.split("\n").map((p) => ({ p })));
  if (article.disclaimer)
    out.push({ h: "Disclaimer" }, ...article.disclaimer.split("\n").map((p) => ({ p })));
  return out;
}
