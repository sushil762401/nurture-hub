import { type Article } from "@/lib/blog/library";
import { minutes, slugify, words } from "@/lib/studio/parse";
import { articleUrl } from "@/lib/studio/github";
import { useRef } from "react";

export function ArticleEditor({ a, set }: { a: Article; set: (a: Article) => void }) {
  const customSlug = useRef(false),
    customTime = useRef(false);
  function update(change: Partial<Article>) {
    const next = { ...a, ...change };
    if (change.title !== undefined && !customSlug.current) next.slug = slugify(next.title);
    if (!customTime.current) next.readMinutes = minutes(next);
    set(next);
  }
  return (
    <>
      <section className="panel stack">
        <div className="row split">
          <h2>Article details</h2>
          <small>By {a.author}</small>
        </div>
        <label>
          Article title
          <input
            name="title"
            required
            value={a.title}
            onChange={(e) => update({ title: e.target.value })}
          />
        </label>
        <label>
          URL slug
          <input
            name="slug"
            required
            maxLength={150}
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            title="Use lowercase letters, digits and single hyphens"
            value={a.slug}
            onChange={(e) => {
              customSlug.current = true;
              update({ slug: e.target.value });
            }}
          />
          <small>{articleUrl(a.slug)}</small>
        </label>
        <div className="fields">
          <label>
            Category
            <input
              required
              name="category"
              list="categories"
              value={a.category}
              onChange={(e) => update({ category: e.target.value })}
            />
            <datalist id="categories">
              <option>Parenting Tips</option>
            </datalist>
          </label>
          <label>
            Publication date
            <input
              required
              name="date"
              type="date"
              value={a.date}
              onChange={(e) => update({ date: e.target.value })}
            />
          </label>
          <label>
            Reading minutes
            <input
              name="readMinutes"
              required
              type="number"
              min="1"
              value={a.readMinutes || ""}
              onChange={(e) => {
                customTime.current = true;
                update({ readMinutes: Number(e.target.value) });
              }}
            />
          </label>
        </div>
        <label>
          Summary · {a.excerpt.length} characters
          <textarea
            name="excerpt"
            required
            value={a.excerpt}
            onChange={(e) => update({ excerpt: e.target.value })}
          />
        </label>
        <h3>Key takeaways</h3>
        {a.takeaways.map((v, i) => (
          <div key={i} className="row">
            <input
              aria-label={"Takeaway " + (i + 1)}
              required
              value={v}
              onChange={(e) =>
                update({ takeaways: a.takeaways.map((x, j) => (i === j ? e.target.value : x)) })
              }
            />
            <button
              type="button"
              onClick={() => update({ takeaways: a.takeaways.filter((_, j) => j !== i) })}
            >
              Remove
            </button>
          </div>
        ))}
        <button type="button" onClick={() => update({ takeaways: [...a.takeaways, ""] })}>
          + Add takeaway
        </button>
        <label>
          Disclaimer
          <textarea
            rows={4}
            value={a.disclaimer}
            onChange={(e) => update({ disclaimer: e.target.value })}
          />
        </label>
      </section>
      <section className="panel stack">
        <h2>Detected content</h2>
        <p>
          {words(a)} words · {a.readMinutes} min · {a.sections.length} sections ·{" "}
          {a.takeaways.length} takeaways · {a.faqs.length} FAQs
        </p>
        <small>To edit body text or FAQs, change the Word document and upload it again.</small>
        {a.sections.map((s, i) => {
          const count = s.items.filter((x) => x.type === "p").length;
          return (
            <div className="section-card" key={i}>
              <details>
                <summary>
                  {i + 1}. {s.heading || "Opening text"}
                  <small>
                    {count} paragraphs · {s.items.length - count} list items
                  </small>
                </summary>
                {s.items.map((x, j) => (
                  <p key={j}>
                    {x.type === "ul" ? "• " : x.type === "ol" ? "# " : ""}
                    {x.text}
                  </p>
                ))}
              </details>
              <button
                className="danger"
                type="button"
                onClick={() => {
                  if (confirm("Remove section " + (i + 1) + " from this draft?"))
                    update({ sections: a.sections.filter((_, j) => i !== j) });
                }}
              >
                Remove section
              </button>
            </div>
          );
        })}
        {!!a.faqs.length && (
          <details>
            <summary>FAQs ({a.faqs.length})</summary>
            {a.faqs.map((f, i) => (
              <p key={i}>
                <strong>{f.question}</strong>
                <br />
                {f.answer}
              </p>
            ))}
          </details>
        )}
      </section>
    </>
  );
}
