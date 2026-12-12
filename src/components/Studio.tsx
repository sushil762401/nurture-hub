import { useEffect, useRef, useState } from "react";
import { FileUp, Leaf, LoaderCircle, LockKeyhole, Settings2 } from "lucide-react";
import { library, visible, articleSchema, type Article } from "@/lib/blog/library";
import {
  read,
  commit,
  loadSettings,
  articleUrl,
  type Settings,
  type Snapshot,
} from "@/lib/studio/github";
import { PublishingSettings } from "./PublishingSettings";
import { prepareCover } from "@/lib/studio/cover";
import type { CoverChoice } from "@/lib/studio/github";
import { coverPath } from "@/lib/blog/library";
import defaultCover from "@/assets/blog/calm.jpg";
import { ArticleEditor } from "./ArticleEditor";

const deployed = { data: library, sha: "" };
type Result = { title: string; url: string; slug: string; removed: boolean };
function list({ data }: Snapshot) {
  return visible(data.originals, data).sort((a, b) => b.date.localeCompare(a.date));
}
export default function Studio({ lock }: { lock: () => void }) {
  const [settings, configure] = useState(loadSettings);
  const [showSettings, show] = useState(false);
  const [snap, update] = useState<Snapshot>(deployed);
  const [draft, set] = useState<Article>();
  const [cover, chooseCover] = useState<CoverChoice>();
  const [missingCover, markMissing] = useState<string>();
  const coverInput = useRef<HTMLInputElement>(null);
  const savedCover =
    cover === undefined ? snap.data.uploaded.find((p) => p.slug === draft?.slug)?.cover : undefined;
  const [revision, bump] = useState(0);
  const [file, select] = useState("");
  const [warnings, warn] = useState<string[]>([]);
  const [search, filter] = useState("");
  const [busy, wait] = useState("");
  const [error, fail] = useState("");
  const [result, done] = useState<Result>();
  const [notice, say] = useState("");
  const [drag, hover] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const status = useRef<HTMLDivElement>(null);
  const posts = list(snap).filter((p) =>
    (p.title + " " + p.slug).toLowerCase().includes(search.toLowerCase()),
  );
  useEffect(() => {
    if (!settings.token || snap.sha) return;
    let active = true;
    wait("Reading GitHub…");
    read(settings)
      .then((s) => {
        if (active) update(s);
      })
      .catch((e) => {
        if (active) fail(e.message);
      })
      .finally(() => {
        if (active) wait("");
      });
    return () => {
      active = false;
    };
  }, [settings, snap.sha]);
  function reset() {
    fail("");
    done(undefined);
    say("");
  }
  function clear() {
    reset();
    select("");
    set(undefined);
    chooseCover(undefined);
    warn([]);
    window.scrollTo(0, 0);
  }
  function issue(e: unknown) {
    fail(e instanceof Error ? e.message : "Something went wrong. Try again.");
    status.current?.scrollIntoView({ block: "center" });
  }
  async function uploadCover(file: File) {
    reset();
    wait("Preparing cover image…");
    try {
      const preview = await prepareCover(file);
      chooseCover({ preview, alt: "" });
    } catch (e) {
      issue(e);
    } finally {
      wait("");
    }
  }
  async function upload(files: FileList) {
    if (busy || !files.length) return;
    reset();
    const f = files[0]!;
    if (
      files.length !== 1 ||
      !f.name.toLowerCase().endsWith(".docx") ||
      !f.size ||
      f.size > 10 * 1024 * 1024
    )
      return fail("Choose one non-empty .docx file up to 10 MB.");
    if (draft && !confirm("Replace the current draft and its edits?")) return;
    wait("Reading Word document…");
    try {
      const { readDocx } = await import("@/lib/studio/docx");
      const parsed = readDocx(new Uint8Array(await f.arrayBuffer()));
      bump((n) => n + 1);
      select(f.name + " · " + Math.ceil(f.size / 1024) + " KB");
      if (draft) chooseCover(undefined);
      set(parsed.article);
      warn(parsed.warnings);
    } catch (e) {
      issue(e);
    } finally {
      wait("");
    }
  }
  async function sync(action: "refresh" | "publish" | "delete", slug = "") {
    if (busy) return;
    reset();
    if (!settings.token) {
      show(true);
      return;
    }
    let article: Article | undefined;
    if (action === "publish") {
      const parsed = articleSchema.safeParse(draft);
      if (!parsed.success) {
        const problem = parsed.error.issues[0]!;
        document.getElementsByName(String(problem.path[0]))[0]?.focus();
        return issue(new Error("Check " + problem.path.join(" ") + ". " + problem.message));
      }
      article = parsed.data;
      slug = article.slug;
    }
    wait("Reading the latest GitHub library…");
    status.current?.scrollIntoView({ block: "center" });
    try {
      const current = await read(settings);
      update(current);
      if (action === "refresh") {
        say("Article list refreshed.");
        return;
      }
      const existing = list(current).find((p) => p.slug === slug);
      if (
        snap.sha !== current.sha &&
        (action === "delete" || existing || list(snap).some((p) => p.slug === slug))
      )
        throw Error("The library changed. Review the refreshed list and try again.");
      const title = article?.title ?? existing?.title;
      if (!title) throw Error("Article no longer available. Check the refreshed list.");
      if (
        action === "delete" &&
        !confirm(
          "Delete “" +
            title +
            "” from the website?\n" +
            articleUrl(slug) +
            "\nThis commits a removal to " +
            settings.branch +
            " and requires redeployment.",
        )
      )
        return;
      if (
        article &&
        existing &&
        !confirm(
          "Replace “" +
            existing.title +
            "” at " +
            articleUrl(slug) +
            "? Cancel to change the slug.",
        )
      )
        return;
      wait("Committing changes to " + settings.branch + "…");
      const saved = await commit(settings, current, slug, article, article ? cover : undefined);
      update(saved.snapshot);
      done({ url: saved.url, title, slug, removed: !article });
      if (article) {
        set(undefined);
        chooseCover(undefined);
        select("");
        warn([]);
      }
    } catch (e) {
      issue(e);
    } finally {
      wait("");
    }
  }
  async function copy(slug: string) {
    try {
      await navigator.clipboard.writeText(articleUrl(slug));
      say("Link copied.");
    } catch {
      issue(new Error("Copy this address manually: " + articleUrl(slug)));
    }
  }
  return (
    <main className="wrap">
      <header className="row split">
        <div className="brand">
          <Leaf /> Nurture Hub
        </div>
        <div className="row">
          <a href="/parenting-tips" target="_blank" rel="noreferrer">
            View blog
          </a>
          <button disabled={!!busy} onClick={() => show(true)}>
            <Settings2 size={17} /> Publishing settings
          </button>
          <button
            disabled={!!busy}
            onClick={() => {
              if ((!draft && !cover) || confirm("Lock Studio and discard the draft?")) lock();
            }}
          >
            <LockKeyhole size={16} /> Lock Studio
          </button>
        </div>
      </header>
      <h1>Blog Studio</h1>
      <p>Turn a Word document into a Parenting Tips article.</p>
      <div ref={status} aria-live="polite">
        {busy && (
          <div className="banner row">
            <LoaderCircle className="spin" />
            {busy}
          </div>
        )}
        {error && (
          <p className="banner" role="alert">
            {error}
          </p>
        )}
        {notice && <p className="banner">{notice}</p>}
        {result && (
          <section className="panel stack success">
            <h2>
              {result.removed ? "Removal" : "Article"}{" "}
              {result.url ? "committed" : "confirmed in GitHub"}
            </h2>
            <strong>{result.title}</strong>
            <p>
              {settings.branch === "main"
                ? "Allow a few minutes for Vercel to rebuild. Cached pages may take longer to update."
                : "Production changes only after merging into main and deploying."}{" "}
              Live status has not been verified.
            </p>
            {!result.removed && (
              <a href={articleUrl(result.slug)} target="_blank" rel="noreferrer">
                {articleUrl(result.slug)}
              </a>
            )}
            <div className="row">
              {!result.removed && <button onClick={() => copy(result.slug)}>Copy URL</button>}
              {result.url && (
                <a href={result.url} target="_blank" rel="noreferrer">
                  View commit
                </a>
              )}
              <button onClick={clear}>Publish another article</button>
            </div>
          </section>
        )}
      </div>
      <fieldset disabled={!!busy} aria-busy={!!busy}>
        <form
          className="columns"
          onSubmit={(e) => {
            e.preventDefault();
            if (draft) void sync("publish");
          }}
        >
          <div className="stack">
            <section className="panel stack">
              <h2>Upload Word document</h2>
              <input
                hidden
                ref={picker}
                type="file"
                accept=".docx"
                onChange={(e) => {
                  if (e.target.files) void upload(e.target.files);
                  e.target.value = "";
                }}
              />
              <button
                type="button"
                className={"drop" + (drag ? " active" : "")}
                onDragOver={(e) => {
                  e.preventDefault();
                  hover(true);
                }}
                onDragLeave={() => hover(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  hover(false);
                  void upload(e.dataTransfer.files);
                }}
                onClick={() => picker.current?.click()}
              >
                <FileUp size={36} />
                <strong>{file || "Drop your Word document here"}</strong>
                <small>.docx only · Up to 10 MB · Read on this device</small>
                <span>{draft ? "Replace document" : "Browse files"}</span>
              </button>
              {draft && (
                <button
                  type="button"
                  onClick={() => {
                    if (confirm("Discard this draft?")) clear();
                  }}
                >
                  Remove document
                </button>
              )}
              <div className="stack">
                <input
                  type="file"
                  ref={coverInput}
                  hidden
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    const image = e.target.files?.[0];
                    e.target.value = "";
                    if (image) void uploadCover(image);
                  }}
                />
                <div className="row">
                  <button type="button" onClick={() => coverInput.current?.click()}>
                    {cover || savedCover ? "Replace cover" : "Upload cover image"}
                  </button>
                  {(cover || savedCover) && (
                    <button
                      type="button"
                      onClick={() => {
                        reset();
                        chooseCover(null);
                      }}
                    >
                      Remove cover
                    </button>
                  )}
                  {cover !== undefined &&
                    snap.data.uploaded.some((p) => p.slug === draft?.slug && p.cover) && (
                      <button type="button" onClick={() => chooseCover(undefined)}>
                        Restore existing cover
                      </button>
                    )}
                </div>
                <small>
                  Optional · JPG, PNG or WebP up to 10 MB. A wide 16:9 image works best.
                </small>
                {(draft || cover) && (
                  <>
                    {savedCover && savedCover.id === missingCover ? (
                      <small role="status">
                        Existing cover preview unavailable. If you just published it, refresh after
                        deployment.
                      </small>
                    ) : (
                      <img
                        onError={() => {
                          if (savedCover) markMissing(savedCover.id);
                        }}
                        className="cover-preview"
                        src={
                          cover?.preview ?? (savedCover ? coverPath(savedCover.id) : defaultCover)
                        }
                        alt={cover?.alt || savedCover?.alt || "Cover preview"}
                      />
                    )}
                    {cover ? (
                      <label>
                        Image description (alt text)
                        <input
                          maxLength={250}
                          placeholder="Describe the image for screen readers"
                          value={cover.alt}
                          onChange={(e) => chooseCover({ ...cover, alt: e.target.value })}
                        />
                      </label>
                    ) : (
                      <small>
                        {savedCover
                          ? "Keeping the existing article cover."
                          : "Using the default Nurture Hub cover."}
                      </small>
                    )}
                  </>
                )}
              </div>
              <details>
                <summary>How to format your Word document</summary>
                <p>
                  Use Word’s Title style, then add optional labels on separate lines. Use Heading
                  1–3 for sections and Word lists for bullets or numbered steps. Keep each question
                  and answer in separate paragraphs.
                </p>
                <pre>{`Small habits for calmer mornings
Category: Parenting Tips
Excerpt: A practical routine for school days.

Getting ready
Give everyone a few minutes to settle.

Key Takeaways
• Pack bags the night before.

FAQs
Q: Where do we start?
A: Choose one change together.

Disclaimer
Add your preferred disclaimer here.`}</pre>
              </details>
              {warnings.map((w, i) => (
                <small key={i}>{w}</small>
              ))}
            </section>
            {draft && (
              <ArticleEditor
                key={revision}
                a={draft}
                set={(a) => {
                  set(a);
                  reset();
                }}
              />
            )}
          </div>
          <aside className="panel stack">
            <h2>Publish article</h2>
            <small>DESTINATION</small>
            <strong>
              {settings.owner}/{settings.repo} · {settings.branch}
            </strong>
            <p>
              {snap.sha
                ? "GitHub library connected."
                : "Showing this website’s deployed library. Connect GitHub to publish."}
            </p>
            <button type="button" onClick={() => show(true)}>
              {settings.token ? "Review settings" : "Connect GitHub"}
            </button>
            <button className="primary" disabled={!draft}>
              {busy && <LoaderCircle className="spin" />}Publish article
            </button>
            <small>
              Publishing commits to GitHub immediately. The date controls display and sorting, not
              scheduling.
            </small>
          </aside>
        </form>
        <section className="panel stack library">
          <div className="row split">
            <h2>Published articles ({posts.length})</h2>
            <button onClick={() => sync("refresh")}>Refresh</button>
          </div>
          <small>
            {snap.sha
              ? "GitHub branch contents may be ahead of deployment."
              : "Website snapshot. Connect GitHub for the latest branch contents."}
          </small>
          <input
            type="search"
            aria-label="Search articles"
            placeholder="Search by title or slug"
            value={search}
            onChange={(e) => filter(e.target.value)}
          />
          {!posts.length && <p>No articles found.</p>}
          {posts.map((p) => (
            <article key={p.slug} className="row split">
              <div>
                <small>
                  {"sections" in p ? "Uploaded · " + p.category : "Original · Parenting Tips"} ·{" "}
                  {p.date} · {p.readMinutes} min
                </small>
                <h3>{p.title}</h3>
                <a href={articleUrl(p.slug)} target="_blank" rel="noreferrer">
                  {articleUrl(p.slug)}
                </a>
              </div>
              <div className="row">
                <button onClick={() => copy(p.slug)}>Copy link</button>
                <button className="danger" onClick={() => sync("delete", p.slug)}>
                  Delete
                </button>
              </div>
            </article>
          ))}
        </section>
      </fieldset>
      {showSettings && (
        <PublishingSettings
          initial={settings}
          close={() => show(false)}
          save={(s, latest) => {
            configure(s);
            update(latest ?? deployed);
            show(false);
            reset();
            say(latest ? "Settings saved." : "Saved credentials cleared.");
          }}
        />
      )}
    </main>
  );
}
