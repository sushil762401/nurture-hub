import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Leaf, LockKeyhole } from "lucide-react";
import Studio from "@/components/Studio";
import css from "../styles/pages/studio.css?raw";

export const Route = createFileRoute("/blog-admin")({
  head: () => ({
    meta: [{ title: "Blog Studio | Nurture Hub" }, { name: "robots", content: "noindex,nofollow" }],
  }),
  component: Gate,
});
const verifier =
  import.meta.env["VITE_STUDIO_PASSWORD_SHA256"] ??
  "a9fa04a3e84746d7a1edbc9ca6ade877c2dcfc08a7f33948733d672397f82be0";
const key = "nh.studio.unlock";
function Gate() {
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const configured = !!verifier && /^[0-9a-f]{64}$/.test(verifier);
  useEffect(() => {
    setReady(true);
    try {
      setOpen(configured && sessionStorage.getItem(key) === "yes");
    } catch {
      setError("Allow session storage to unlock.");
    }
  }, [configured]);
  return (
    <div className="studio">
      <style>{css}</style>
      {open ? (
        <Studio
          lock={() => {
            setOpen(false);
            setShow(false);
            sessionStorage.removeItem(key);
          }}
        />
      ) : (
        <main className="gate">
          <form
            method="post"
            className="panel stack"
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              setBusy(true);
              try {
                const input = String(new FormData(form).get("pass"));
                const digest = await crypto.subtle.digest(
                  "SHA-256",
                  new TextEncoder().encode(input),
                );
                const hash = Array.from(new Uint8Array(digest), (b) =>
                  b.toString(16).padStart(2, "0"),
                ).join("");
                if (!configured || hash !== verifier) {
                  setError("Incorrect password. Try again.");
                  return;
                }
                sessionStorage.setItem(key, "yes");
                form.reset();
                setError("");
                setOpen(true);
              } catch {
                setError("Use HTTPS and allow session storage.");
              } finally {
                setBusy(false);
              }
            }}
          >
            <div className="brand">
              <Leaf /> Nurture Hub
            </div>
            <h1>Blog Studio</h1>
            <p>Prepare Word documents for Parenting Tips.</p>
            <label>
              Studio password
              <input
                disabled={!ready}
                type={show ? "text" : "password"}
                name="pass"
                autoComplete="current-password"
                required
              />
            </label>
            <label className="row">
              <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />{" "}
              Show password
            </label>
            {!configured && (
              <p role="alert">Setup required. Configure VITE_STUDIO_PASSWORD_SHA256 and rebuild.</p>
            )}
            {error && <p role="alert">{error}</p>}
            <button className="primary" disabled={!ready || busy || !configured}>
              <LockKeyhole size={17} /> {busy ? "Checking…" : "Unlock Studio"}
            </button>
            <small>
              This browser-only lock can be bypassed. GitHub controls publishing access.
            </small>
          </form>
        </main>
      )}
    </div>
  );
}
