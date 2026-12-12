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

describe("Cover publishing", () => {
  const id = "b".repeat(40);
  const snapshot = {
    data: library,
    sha: "a".repeat(40),
    parent: "c".repeat(40),
    tree: "d".repeat(40),
  };
  const settings = { ...defaults, token: "simulation-only" };
  afterEach(() => vi.unstubAllGlobals());
  it("restricts cover references to Git blob identifiers", () => {
    expect(
      articleSchema.safeParse({ ...article, cover: { id: "../other", alt: "" } }).success,
    ).toBe(false);
  });
  it("publishes both files on one non-forced ref update and removes the unreferenced cover", async () => {
    const fetcher = vi.fn(async () => Response.json({ sha: id }));
    vi.stubGlobal("fetch", fetcher);
    const result = await commit(settings, snapshot, article.slug, article, {
      preview: "data:image/jpeg;base64,/9j/",
      alt: "A family",
    });
    expect(result.snapshot.data.uploaded[0]?.cover).toEqual({ id, alt: "A family" });
    const calls = () =>
      vi.mocked(fetch).mock.calls.map(([url, init]) => ({
        url,
        method: init?.method,
        body: JSON.parse(String(init?.body)),
      }));
    expect(calls()[2]?.body).toMatchObject({
      base_tree: snapshot.tree,
      tree: [
        { path: "src/lib/blog/library.json" },
        { path: "public/blog-covers/" + id + ".jpg", sha: id },
      ],
    });
    expect(calls()[3]?.body.parents).toEqual([snapshot.parent]);
    expect(calls()[4]).toMatchObject({ method: "PATCH", body: { force: false } });
    fetcher.mockClear();
    await commit(settings, result.snapshot, article.slug);
    expect(calls()[1]?.body.tree[1]).toMatchObject({
      path: "public/blog-covers/" + id + ".jpg",
      sha: null,
    });
  });
  it("keeps a file referenced by another article when removing a cover", async () => {
    const covered = { ...article, cover: { id, alt: "A family" } };
    const data = { ...library, uploaded: [covered, { ...covered, slug: "second-post" }] };
    const fetcher = vi.fn(async () => Response.json({ content: { sha: id }, commit: { sha: id } }));
    vi.stubGlobal("fetch", fetcher);
    const result = await commit(settings, { ...snapshot, data }, article.slug, article, null);
    expect(result.snapshot.data.uploaded[0]?.cover).toBeUndefined();
    expect(result.snapshot.data.uploaded[1]?.cover?.id).toBe(id);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});
