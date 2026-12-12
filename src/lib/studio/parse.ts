import type { Article } from "../blog/library";

export const fallback =
  "This article is provided for general informational purposes only and does not constitute professional advice. Please consult a qualified professional for guidance specific to your circumstances.";
export function slugify(title: string) {
  return title
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[’']|\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
export function words(a: Article) {
  return (
    [
      ...a.sections.flatMap((s) => [s.heading, ...s.items.map((i) => i.text)]),
      ...a.takeaways,
      ...a.faqs.flatMap((f) => [f.question, f.answer]),
      a.disclaimer,
    ]
      .join(" ")
      .match(/\S+/g)?.length ?? 0
  );
}
export const minutes = (a: Article) => Math.max(1, Math.ceil(words(a) / 200));
type Line = { text: string; style: string; bold: boolean; type: "p" | "ul" | "ol" };
const special =
  /^(key takeaways?|key points|important takeaways|main takeaways|things to remember|what you will learn|frequently asked questions|faqs?|questions and answers|common questions|(?:(?:general|medical|legal|important) )?disclaimer)\s*:?$/i;
const meta =
  /^(categories|category|article category|topic|excerpt|summary|short description|article summary|introduction summary|author)(?:\s*[:–-]\s*(.*)|$)/i;
export function parseLines(lines: Line[]) {
  const warnings: string[] = [];
  const a: Article = {
    title: "",
    slug: "",
    author: "Sashi",
    date: new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata" }).format(new Date()),
    category: "Parenting Tips",
    readMinutes: 1,
    excerpt: "",
    sections: [],
    takeaways: [],
    faqs: [],
    disclaimer: "",
  };
  const content = lines.filter(
    (l) =>
      !/^([-_=*•]{3,}|nurture\s*hub|(?:https?:\/\/|www\.)?nurturehub-sashi\.in\/?|connect@sashi-nurturehub\.com|(?:tel|phone|email):.*)$/i.test(
        l.text,
      ),
  );
  const body: Line[] = [];
  for (let i = 0; i < content.length; i++) {
    const line = content[i]!;
    const m = line.text.match(meta);
    if (!m) {
      body.push(line);
      continue;
    }
    let value = m[2]?.trim();
    const next = content[i + 1];
    if (
      !value &&
      next &&
      !meta.test(next.text) &&
      !special.test(next.text) &&
      !next.style.match(/^title/i)
    )
      value = content[++i]!.text;
    if (!value) {
      warnings.push("Check missing " + m[1] + ".");
      continue;
    }
    if (/categ|topic/i.test(m[1]!)) a.category = value;
    else if (/^author/i.test(m[1]!)) a.author = value;
    else a.excerpt = value;
  }
  const title = body.find((l) => /^title$/i.test(l.style)) ?? body[0];
  if (title && !special.test(title.text) && title.type === "p") {
    a.title = title.text;
    if (!/^(title|heading1)$/i.test(title.style))
      warnings.push("Check the title inferred from the first paragraph.");
    body.splice(body.indexOf(title), 1);
  } else warnings.push("Enter a title before publishing.");
  a.slug = slugify(a.title);
  let mode = "body";
  let section: Article["sections"][number] | undefined;
  let faq: Article["faqs"][number] | undefined;
  const add = (text: string, type: Line["type"]) => {
    if (!section) {
      section = { heading: "", items: [] };
      a.sections.push(section);
    }
    section.items.push({ text, type });
  };
  for (const l of body) {
    const text = l.text;
    if (special.test(text)) {
      mode = /disclaimer/i.test(text) ? "disclaimer" : /faq|questions/i.test(text) ? "faq" : "keys";
      section = undefined;
      faq = undefined;
      continue;
    }
    const styled = /^heading[123]$/i.test(l.style);
    if (mode === "faq") {
      const answer = /^a(?:nswer)?\s*:/i.test(text);
      if (
        !answer &&
        (/^q(?:uestion)?\s*:/i.test(text) || text.endsWith("?") || l.bold || l.type === "ol")
      ) {
        faq = { question: text.replace(/^q(?:uestion)?\s*:\s*/i, ""), answer: "" };
        a.faqs.push(faq);
        continue;
      }
      if (!styled || answer) {
        if (faq)
          faq.answer = [faq.answer, text.replace(/^a(?:nswer)?\s*:\s*/i, "")]
            .filter(Boolean)
            .join("\n");
        else {
          add(text, l.type);
          warnings.push("Unpaired FAQ text was kept in the body. Check the document.");
        }
        continue;
      }
    }
    if (
      styled ||
      /^introduction$|^conclusion$/i.test(text) ||
      (mode === "body" &&
        l.type === "p" &&
        (l.bold || /^[A-Z][A-Z ]{4,}$/.test(text)) &&
        text.length < 110 &&
        !/[.!]$/.test(text))
    ) {
      mode = "body";
      section = { heading: text, items: [] };
      a.sections.push(section);
      continue;
    }
    if (mode === "keys") a.takeaways.push(text);
    else if (mode === "disclaimer") a.disclaimer = [a.disclaimer, text].filter(Boolean).join("\n");
    else add(text, l.type);
  }
  if (a.faqs.some((f) => !f.answer || !f.question))
    warnings.push("Incomplete FAQ. Correct the Word file and upload it again.");
  if (!a.disclaimer) a.disclaimer = fallback;
  const items = a.sections.flatMap((s) => s.items);
  if (!a.excerpt)
    a.excerpt = (items.find((i) => i.type === "p") ?? items[0])?.text.slice(0, 180) ?? "";
  a.readMinutes = minutes(a);
  return { article: a, warnings };
}
