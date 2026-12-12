import { describe, it, expect, afterEach, vi } from "vitest";
import { zipSync, strToU8 } from "fflate";
import { readDocx } from "./docx";
import { articleSchema, blocks, change, library, visible } from "../blog/library";
import { ORIGINALS } from "../blog/posts";
import { commit, defaults, read } from "./github";
import { fallback, slugify } from "./parse";

function word(...paragraphs: string[]) {
  return zipSync({
    "word/document.xml": strToU8(
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
        paragraphs
          .map(
            (text) =>
              "<w:p>" +
              (text.startsWith("#") ? '<w:pPr><w:pStyle w:val="Heading1"/></w:pPr>' : "") +
              "<w:r><w:t>" +
              text.replace(/^#/, "") +
              "</w:t></w:r></w:p>",
          )
          .join("") +
        "</w:body></w:document>",
    ),
  });
}
const { article } = readDocx(
  word(
    "Nurture Hub",
    "WHAT KIND OF PARENT ARE YOU?",
    "A short intro",
    "#Four familiar parenting styles",
    "- Friendly",
    "1. Step one",
  ),
);
describe("Word import", () => {
  it("keeps an opening title when a later section uses Heading 1", () => {
    expect(article.title).toBe("WHAT KIND OF PARENT ARE YOU?");
    expect(article.excerpt).toBe("A short intro");
    expect(article.disclaimer).toBe(fallback);
    expect(article.category).toBe("Parenting Tips");
    expect(blocks(article)).toContainEqual({ ol: ["Step one"] });
    expect(blocks(article)).toContainEqual({ ul: ["Friendly"] });
  });
  it("extracts metadata and separates takeaways, FAQs and disclaimers", () => {
    const a = readDocx(
      word(
        "Café time",
        "Category: Habits",
        "Summary",
        "Take a break.",
        "Start here.",
        "Key Takeaways",
        "• Pause",
        "FAQs",
        "Q: Why?",
        "A: Relax.",
        "Slow down.",
        "Next?",
        "Breathe.",
        "Disclaimer",
        "For information.",
      ),
    ).article;
    expect(a).toMatchObject({
      slug: "cafe-time",
      excerpt: "Take a break.",
      category: "Habits",
      takeaways: ["Pause"],
      faqs: [
        { question: "Why?", answer: "Relax.\nSlow down." },
        { question: "Next?", answer: "Breathe." },
      ],
      disclaimer: "For information.",
    });
    expect(a.sections[0]?.items).toHaveLength(1);
  });
  it("rejects unreadable or incomplete input", () => {
    expect(() => readDocx(new Uint8Array())).toThrow();
    expect(() => readDocx(word())).toThrow();
    expect(articleSchema.safeParse(readDocx(word("Only title")).article).success).toBe(false);
    expect(articleSchema.safeParse({ ...article, slug: "../bad" }).success).toBe(false);
    expect(slugify("Don’t / Stop!")).toBe("dont-stop");
  });
});
describe("Article catalog", () => {
  it("matches the bundled metadata", () => {
    expect(library.originals).toHaveLength(ORIGINALS.length);
    for (const p of ORIGINALS)
      expect(library.originals).toContainEqual({
        slug: p.slug,
        title: p.title,
        date: p.date,
        readMinutes: p.readMinutes,
      });
  });
  it("hides overridden originals on removal and allows republication", () => {
    const slug = ORIGINALS[0]!.slug;
    const updated = change(library, slug, { ...article, slug });
    expect(visible(ORIGINALS, updated).filter((p) => p.slug === slug)).toHaveLength(1);
    const removed = change(updated, slug);
    expect(visible(ORIGINALS, removed).some((p) => p.slug === slug)).toBe(false);
    expect(change(removed, slug, { ...article, slug }).hidden).not.toContain(slug);
  });
});
describe("Repository errors", () => {
  const settings = { ...defaults, token: "simulation-only" };
  afterEach(() => {
    vi.unstubAllGlobals();
  });
  it("redacts server messages and fails on conflicts without retrying writes", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response("secret", { status: 409 }));
    vi.stubGlobal("fetch", fetcher);
    await expect(
      commit(settings, { sha: "a".repeat(40), data: library }, article.slug, article),
    ).rejects.toThrow("repository changed");
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher.mock.calls[0]![1].body).not.toContain(settings.token);
  });
  it("reports invalid tokens", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 401 })));
    await expect(read(settings)).rejects.toThrow("rejected the token");
  });
});
