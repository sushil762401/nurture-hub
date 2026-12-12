import { useState, useEffect, useRef } from "react";
import {
  defaults,
  storageKey,
  loadSettings,
  read,
  validate,
  type Settings,
  type Snapshot,
} from "@/lib/studio/github";
export function PublishingSettings({
  initial,
  close,
  save,
}: {
  initial: Settings;
  close: () => void;
  save: (s: Settings, snapshot?: Snapshot) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [s, set] = useState(initial);
  const [remember, rememberToken] = useState(
    () => !!initial.token && initial.token === loadSettings().token,
  );
  const [show, reveal] = useState(false);
  const [busy, wait] = useState(false);
  const [message, status] = useState("");
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  function clear(all: boolean) {
    try {
      localStorage.removeItem(storageKey);
      const next = all ? defaults : { ...initial, token: "" };
      if (!all) localStorage.setItem(storageKey, JSON.stringify(next));
      save(next);
    } catch {
      status("Could not clear browser storage. Check site permissions.");
    }
  }
  async function connect(store: boolean) {
    wait(true);
    status("Reading GitHub…");
    try {
      validate(s);
      const snapshot = await read(s);
      if (store) {
        localStorage.setItem(storageKey, JSON.stringify({ ...s, token: remember ? s.token : "" }));
        save(s, snapshot);
      } else
        status("Connected. The article library is readable. Write access is checked on publish.");
    } catch (e) {
      status(e instanceof Error ? e.message : "Check your settings.");
    } finally {
      wait(false);
    }
  }
  return (
    <dialog
      ref={ref}
      aria-labelledby="settings-title"
      onCancel={(e) => {
        if (busy) e.preventDefault();
        else close();
      }}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void connect(true);
        }}
      >
        <fieldset className="stack" disabled={busy}>
          <h2 id="settings-title">Publishing settings</h2>
          <p>
            Connect to the branch that deploys Parenting Tips. Save checks the library without
            publishing.
          </p>
          {(["owner", "repo", "branch", "token"] as const).map((k) => (
            <label key={k}>
              {
                {
                  owner: "GitHub owner or organisation",
                  repo: "Repository",
                  branch: "Publishing branch",
                  token: "Fine-grained GitHub token",
                }[k]
              }
              <input
                required
                autoComplete="off"
                spellCheck={false}
                type={k === "token" && !show ? "password" : "text"}
                value={s[k]}
                onChange={(e) => {
                  set({ ...s, [k]: e.target.value.trim() });
                  status("");
                }}
              />
            </label>
          ))}
          <label className="row">
            <input type="checkbox" checked={show} onChange={(e) => reveal(e.target.checked)} /> Show
            token
          </label>
          <details>
            <summary>How to create a token</summary>
            <p>
              In{" "}
              <a
                href="https://github.com/settings/personal-access-tokens/new"
                target="_blank"
                rel="noreferrer"
              >
                GitHub fine-grained tokens
              </a>
              , choose the repository owner, a short expiry and only this repository. Grant Contents
              read and write, generate the token and paste it here. Revoke unused tokens in GitHub.
            </p>
          </details>
          <label className="row">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => rememberToken(e.target.checked)}
            />{" "}
            Remember token on this device
          </label>
          <small>
            Leave off to keep the token in memory until refresh or lock. Saving stores it
            unencrypted in this browser. Site scripts and anyone with browser access may read it,
            even when locked. Use only on a trusted personal device.
          </small>
          <div className="row">
            <button type="button" onClick={() => clear(false)}>
              Clear token
            </button>
            <button type="button" onClick={() => clear(true)}>
              Clear saved settings
            </button>
          </div>
          <p role="status">{message}</p>
          <div className="row">
            <button className="primary">Save settings</button>
            <button type="button" onClick={() => connect(false)}>
              Test connection
            </button>
            <button type="button" onClick={close}>
              Cancel
            </button>
          </div>
        </fieldset>
      </form>
    </dialog>
  );
}
