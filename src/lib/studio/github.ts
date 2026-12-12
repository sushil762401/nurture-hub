import { SITE_URL } from "@/lib/services/countries";
import { coverPath, librarySchema, type Library, change, type Article } from "../blog/library";
export const defaults = { owner: "sushil762401", repo: "nurture-hub", branch: "main", token: "" };
export type Settings = typeof defaults;
export type Snapshot = { parent?: string; tree?: string; sha: string; data: Library };
const file = "src/lib/blog/library.json";
export function validate(s: Settings) {
  if (
    !/^[a-z0-9-]+$/i.test(s.owner) ||
    !/^[\w.-]+$/.test(s.repo) ||
    /^\.+$/.test(s.repo) ||
    !s.branch
      .split("/")
      .every(
        (p) => /^[\w.-]+$/.test(p) && !p.startsWith(".") && !p.endsWith(".") && !p.includes(".."),
      ) ||
    !s.token.trim() ||
    /\s/.test(s.token)
  )
    throw Error("Check the owner, repository, branch and GitHub token.");
}
class GithubError extends Error {}
async function api(s: Settings, path: string, body?: object, raw = false, method = "PUT") {
  validate(s);
  const result = await fetch(
    "https://api.github.com/repos/" + s.owner + "/" + s.repo + "/" + path,
    {
      headers: {
        Authorization: "Bearer " + s.token,
        Accept: raw ? "application/vnd.github.raw+json" : "application/vnd.github+json",
        "Content-Type": "application/json",
      },
      method: body ? method : "GET",
      body: body ? JSON.stringify(body) : null,
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
      referrerPolicy: "no-referrer",
      signal: AbortSignal.timeout(30000),
    },
  );
  if (!result.ok) {
    const errors: Record<number, string> = {
      401: "GitHub rejected the token. Check its value and expiry.",
      403: "Check repository permissions, branch protection and GitHub request limits.",
      404: "Check repository access, branch and the Blog Studio library path.",
      409: "The repository changed. Refresh and review the article before retrying.",
      422: "GitHub rejected this update. Check branch rules and refresh before retrying.",
      429: "GitHub request limit reached. Try again later.",
    };
    if (result.status >= 500) throw Error();
    throw new GithubError(errors[result.status] ?? "GitHub could not complete the request.");
  }
  return result;
}
export async function read(s: Settings): Promise<Snapshot> {
  try {
    const head = await (await api(s, "commits/" + encodeURIComponent(s.branch))).json();
    if (!/^[a-f0-9]{40}$/.test(head.sha)) throw Error();
    const path = "contents/" + file + "?ref=" + head.sha;
    const info = await (await api(s, path)).json();
    if (info.type !== "file" || !/^([a-f0-9]{40})$/.test(info.sha))
      throw new GithubError("Unexpected repository file. Check your settings.");
    const raw = await (await api(s, path, undefined, true)).text();
    try {
      return {
        parent: head.sha,
        tree: head.commit.tree.sha,
        sha: info.sha,
        data: librarySchema.parse(JSON.parse(raw)),
      };
    } catch {
      throw new GithubError(
        "Invalid article library. Ask the site maintainer to check the JSON before publishing.",
      );
    }
  } catch (e) {
    if (e instanceof GithubError) throw e;
    throw Error("Unable to read GitHub. Check your connection and settings.");
  }
}
function base64(text: string) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192)
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(binary);
}
export type CoverChoice = { preview: string; alt: string } | null;

// Undefined keeps a matching post's existing cover. Null explicitly restores the default.
export async function commit(
  s: Settings,
  current: Snapshot,
  slug: string,
  article?: Article,
  choice?: CoverChoice,
) {
  const { data, sha } = current;
  const existing = [...data.uploaded, ...data.originals].find((p) => p.slug === slug);
  if (!article && !existing) throw Error("This article no longer exists. Refresh the list.");
  const previous = data.uploaded.find((p) => p.slug === slug)?.cover;
  const git = async (path: string, body: object, method = "POST") => {
    const result = await (await api(s, "git/" + path, body, false, method)).json();
    if (typeof result.sha !== "string" || !/^[a-f0-9]{40}$/.test(result.sha))
      throw Error("Unexpected GitHub object.");
    return result.sha as string;
  };
  if (article) {
    let cover = previous;
    if (choice === null) cover = undefined;
    if (choice) {
      if (
        !choice.preview.startsWith("data:image/jpeg;base64,") ||
        choice.alt.length > 250 ||
        (s.token.length >= 12 && choice.alt.includes(s.token))
      )
        throw Error("Check your cover image and description.");
      try {
        const id = await git("blobs", {
          content: choice.preview.split(",")[1],
          encoding: "base64",
        });
        cover = { id, alt: choice.alt };
      } catch (e) {
        if (e instanceof GithubError) throw e;
        throw Error("Cover upload failed. Check your connection and retry.");
      }
    }
    article = { ...article, cover };
    if (!cover) delete article.cover;
  }
  const next = change(data, slug, article);
  const image = article?.cover;
  const remove = previous && !next.uploaded.some((p) => p.cover?.id === previous.id);
  const action = article ? (existing ? "Update" : "Publish") : "Remove";
  const message = action + " article: " + (article ?? existing)!.title;
  const text = JSON.stringify(next, null, 2) + "\n";
  if (s.token.length >= 12 && text.includes(s.token))
    throw Error("Remove sensitive information from the article.");
  try {
    // Publish file changes together so no deployment points at an absent image.
    if (remove || (image && image.id !== previous?.id)) {
      if (!current.parent || !current.tree)
        throw new GithubError("Refresh the library before publishing a cover.");
      const librarySha = await git("blobs", { content: text, encoding: "utf-8" });
      const entry = (path: string, id: string | null) => ({
        path,
        mode: "100644",
        type: "blob",
        sha: id,
      });
      const entries = [entry(file, librarySha)];
      if (image) entries.push(entry("public" + coverPath(image.id), image.id));
      if (remove) entries.push(entry("public" + coverPath(previous.id), null));
      const tree = await git("trees", { base_tree: current.tree, tree: entries });
      const parent = await git("commits", { message, tree, parents: [current.parent] });
      const branch = s.branch.split("/").map(encodeURIComponent).join("/");
      await api(s, "git/refs/heads/" + branch, { sha: parent, force: false }, false, "PATCH");
      return {
        snapshot: { parent, tree, sha: librarySha, data: next },
        url: "https://github.com/" + s.owner + "/" + s.repo + "/commit/" + parent,
      };
    }
    const result = await (
      await api(s, "contents/" + file, { branch: s.branch, sha, message, content: base64(text) })
    ).json();
    if (![result.content.sha, result.commit.sha].every((id) => /^[a-f0-9]{40}$/.test(id)))
      throw Error();
    return {
      snapshot: { data: next, sha: result.content.sha as string },
      url: "https://github.com/" + s.owner + "/" + s.repo + "/commit/" + result.commit.sha,
    };
  } catch (e) {
    if (e instanceof GithubError) throw e;
    const latest = await read(s).catch(() => null);
    if (latest && JSON.stringify(latest.data) === JSON.stringify(next))
      return { snapshot: latest, url: "" };
    throw Error("Commit status unknown. Refresh the list and check GitHub before retrying.");
  }
}

export const storageKey = "nh.studio.settings";
export function loadSettings(): Settings {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey) ?? "{}");
    return Object.fromEntries(
      Object.entries(defaults).map(([k, v]) => [k, typeof data[k] === "string" ? data[k] : v]),
    ) as Settings;
  } catch {
    return defaults;
  }
}
export const articleUrl = (slug: string) => SITE_URL + "/parenting-tips/" + slug;
