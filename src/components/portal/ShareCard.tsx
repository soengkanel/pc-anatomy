"use client";

// Student → Profile → "My digital card": a live preview plus a private link to share it.
// Sharing is off until the student turns it on, and they can switch it off or replace the link any time.
import { useEffect, useState } from "react";
import { Check, Copy, Download, ImageIcon, Link2, Loader2, RefreshCw, Share2 } from "lucide-react";
import { cardImage, downloadBlob } from "@/lib/card-image";
import { exportName } from "@/lib/filename";
import { DigitalCard } from "@/components/lms/DigitalCard";

export function ShareCard({
  firstName,
  lastName,
  classSection,
  phone,
  photoSrc,
  readOnly,
}: {
  firstName: string;
  lastName: string;
  classSection: string;
  phone: string;
  photoSrc: string | null;
  readOnly: boolean;
}) {
  const [token, setToken] = useState<string | null | undefined>(undefined); // undefined = loading
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [img, setImg] = useState<"copying" | "copied" | "saved" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-only values, read after mount
    setOrigin(window.location.origin);
    setCanShare(typeof navigator.share === "function");
    let alive = true;
    fetch("/api/student/card", { cache: "no-store" })
      .then((r) => r.json())
      .then(async (j) => {
        if (!alive) return;
        if (j.token || readOnly) return setToken(j.token ?? null);
        // Every student gets a link by default (a teacher viewing as the student can't create one).
        const c = await fetch("/api/student/card", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
        const cj = await c.json().catch(() => ({}));
        if (alive) setToken(c.ok ? cj.token ?? null : null);
      })
      .catch(() => alive && setToken(null));
    return () => {
      alive = false;
    };
  }, [readOnly]);

  const call = async (method: "POST", body?: object) => {
    setBusy(true);
    setError(null);
    const r = await fetch("/api/student/card", {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return setError(j.error ?? "Something went wrong. Please try again.");
    setToken(j.token ?? null);
  };

  const url = token ? `${origin}/card/${token}` : "";
  const copy = async () => {
    await navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  // Copy the card as a picture (paste it into Telegram, Messenger, …). Browsers that can't copy
  // images (or deny it) get the PNG as a download instead.
  const imageOpts = { firstName, lastName, classSection, phone, photoSrc };
  const fileName = `${exportName("Student_card", `${firstName} ${lastName}`)}.png`;
  const copyImage = async () => {
    setImg("copying");
    setError(null);
    try {
      const made = cardImage(imageOpts);
      if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
        // The promise goes in synchronously: Safari only allows the write inside the tap.
        await navigator.clipboard.write([new ClipboardItem({ "image/png": made })]);
        setImg("copied");
      } else {
        downloadBlob(await made, fileName);
        setImg("saved");
      }
    } catch {
      try {
        downloadBlob(await cardImage(imageOpts), fileName);
        setImg("saved");
      } catch {
        setImg(null);
        setError("Couldn't make the image. Please try again.");
      }
    }
    setTimeout(() => setImg(null), 2200);
  };
  const saveImage = async () => {
    try {
      downloadBlob(await cardImage(imageOpts), fileName);
      setImg("saved");
      setTimeout(() => setImg(null), 2200);
    } catch {
      setError("Couldn't make the image. Please try again.");
    }
  };
  const share = () => navigator.share({ title: `${firstName} ${lastName} · IDIC student card`, url }).catch(() => {});

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <h2 className="text-[14px] font-semibold text-white">My digital card</h2>
      <p className="mt-0.5 text-[12.5px] text-neutral-400">Your student ID card. Copy the link below to share it.</p>

      <div className="mt-4">
        <DigitalCard firstName={firstName} lastName={lastName} classSection={classSection} phone={phone} photoSrc={photoSrc} />
      </div>

      <div className="mt-3 flex gap-2">
        <button onClick={() => void copyImage()} disabled={img === "copying"}
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-violet-400/60 bg-violet-500/40 text-[13.5px] font-semibold text-white hover:bg-violet-500/55 disabled:opacity-60">
          {img === "copying" ? <Loader2 className="h-4 w-4 animate-spin" /> : img === "copied" || img === "saved" ? <Check className="h-4 w-4 text-emerald-300" /> : <ImageIcon className="h-4 w-4" />}
          {img === "copied" ? "Image copied" : img === "saved" ? "Image saved" : "Copy card as image"}
        </button>
        <button onClick={() => void saveImage()} title="Save card as a picture" aria-label="Save card as a picture"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/15 text-neutral-200 hover:bg-white/10">
          <Download className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-5">
        {token === undefined ? (
          <Loader2 className="mx-auto h-5 w-5 animate-spin text-neutral-400" />
        ) : token === null ? (
          <p className="text-center text-[12.5px] text-neutral-500">{readOnly ? "This student's link isn't created yet." : "Couldn't create your link. Please reload the page."}</p>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-black/30 py-1.5 pl-3 pr-1.5">
              <Link2 className="h-4 w-4 shrink-0 text-violet-300" />
              <input readOnly value={url} onFocus={(e) => e.currentTarget.select()} aria-label="Your card link"
                className="min-w-0 flex-1 bg-transparent px-1 font-mono text-[12.5px] text-neutral-200 outline-none" />
              <button onClick={() => void copy()} title={copied ? "Copied" : "Copy link"} aria-label="Copy link"
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg border ${copied ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300" : "border-violet-400/50 bg-violet-500/25 text-violet-100 hover:bg-violet-500/40"}`}>
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </button>
              {canShare && (
                <button onClick={share} title="Share…" aria-label="Share"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/15 text-neutral-200 hover:bg-white/10">
                  <Share2 className="h-4 w-4" />
                </button>
              )}
            </div>
            <button disabled={readOnly || busy} onClick={() => { if (confirm("Make a new link? The old link will stop working.")) void call("POST", { regenerate: true }); }}
              className="inline-flex items-center gap-1.5 text-[12.5px] text-neutral-400 hover:text-white disabled:opacity-50">
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />} New link (the old one stops working)
            </button>
          </div>
        )}
        {error && <p role="alert" className="mt-3 text-[12.5px] text-rose-300">{error}</p>}
        <p className="mt-3 text-[11.5px] text-neutral-500">The card shows your photo, name, mobile number and class. Only people you send the link to can open it. If it gets passed around, make a new link and the old one stops working.</p>
      </div>
    </section>
  );
}
