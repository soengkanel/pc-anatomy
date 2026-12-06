"use client";

// Student portal → Profile: photo, name, class and PIN. The mobile number is the
// username; it is shown but not editable here (scores are filed under it).
import { useEffect, useRef, useState } from "react";
import { Camera, Check, KeyRound, Loader2, Trash2 } from "lucide-react";
import { SHIFTS, TEAMS, classCode, parseClass } from "@/lib/classes";
import type { StudentIdentity } from "@/lib/lms";
import { ShareCard } from "./ShareCard";

type Profile = StudentIdentity & { hasPhoto: boolean; photoVersion: number };

const input =
  "w-full rounded-md border border-white/10 bg-black/30 px-3 py-2 text-[13px] text-white outline-none focus:border-violet-400/60 disabled:opacity-60";
const card = "rounded-2xl border border-white/10 bg-white/[0.03] p-5";

/** Square-crop and shrink to a ≈320px JPEG that stays well under the server limit. */
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const side = Math.min(bmp.width, bmp.height);
  const c = document.createElement("canvas");
  c.width = c.height = Math.min(320, side);
  c.getContext("2d")!.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, c.width, c.height);
  for (const q of [0.85, 0.7, 0.55, 0.4]) {
    const blob = await new Promise<Blob | null>((res) => c.toBlob(res, "image/jpeg", q));
    if (blob && blob.size <= 140_000) return blob;
  }
  throw new Error("That photo is too big even after shrinking. Try another one.");
}

export function StudentProfile({ onChanged, onPhoto }: { onChanged: (s: StudentIdentity) => void; onPhoto?: (has: boolean, version: number) => void }) {
  const [p, setP] = useState<Profile | null>(null);
  const [readOnly, setReadOnly] = useState(false);
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [team, setTeam] = useState("");
  const [shift, setShift] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string; where: "photo" | "details" | "pin" } | null>(null);
  const [busy, setBusy] = useState<"photo" | "details" | "pin" | null>(null);
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const file = useRef<HTMLInputElement>(null);

  const load = (j: { profile: Profile }) => {
    setP(j.profile);
    setFirst(j.profile.firstName);
    setLast(j.profile.lastName);
    const c = parseClass(j.profile.classSection);
    setTeam(c ? String(c.team) : "");
    setShift(c ? String(c.shift) : "");
  };

  useEffect(() => {
    let alive = true;
    fetch("/api/student/profile", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        if (!alive || !j.profile) return;
        load(j);
        setReadOnly(!!j.readOnly);
      });
    return () => {
      alive = false;
    };
  }, []);

  const say = (where: "photo" | "details" | "pin", ok: boolean, text: string) => setMsg({ ok, text, where });

  const upload = async (f: File) => {
    setBusy("photo");
    setMsg(null);
    try {
      const blob = await shrink(f);
      const r = await fetch("/api/student/photo", { method: "PUT", headers: { "Content-Type": "image/jpeg" }, body: blob });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error ?? "Could not upload.");
      setP((x) => x && { ...x, hasPhoto: true, photoVersion: j.photoVersion });
      onPhoto?.(true, j.photoVersion);
      say("photo", true, "Photo updated.");
    } catch (e) {
      say("photo", false, e instanceof Error ? e.message : "Could not use that photo.");
    }
    setBusy(null);
  };

  const removePhoto = async () => {
    if (!confirm("Remove your photo?")) return;
    setBusy("photo");
    const r = await fetch("/api/student/photo", { method: "DELETE" });
    setBusy(null);
    if (r.ok) {
      setP((x) => x && { ...x, hasPhoto: false });
      onPhoto?.(false, 0);
      say("photo", true, "Photo removed.");
    } else say("photo", false, "Could not remove it.");
  };

  const saveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!team || !shift) return say("details", false, "Pick your team and shift.");
    setBusy("details");
    setMsg(null);
    const r = await fetch("/api/student/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ firstName: first, lastName: last, classSection: classCode(Number(team), Number(shift)) }),
    });
    const j = await r.json().catch(() => ({}));
    setBusy(null);
    if (!r.ok) return say("details", false, j.error ?? "Could not save.");
    load(j);
    onChanged({ studentId: j.profile.studentId, firstName: j.profile.firstName, lastName: j.profile.lastName, classSection: j.profile.classSection });
    say("details", true, "Profile saved.");
  };

  const savePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (next !== again) return say("pin", false, "The two new PINs don't match.");
    setBusy("pin");
    setMsg(null);
    const r = await fetch("/api/student/profile/pin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPin: cur, newPin: next }),
    });
    const j = await r.json().catch(() => ({}));
    setBusy(null);
    if (!r.ok) return say("pin", false, j.error ?? "Could not change the PIN.");
    setCur(""); setNext(""); setAgain("");
    say("pin", true, "PIN changed. Use the new one next time you sign in.");
  };

  if (!p) return <Loader2 className="mx-auto h-6 w-6 animate-spin text-neutral-400" />;
  const note = (w: "photo" | "details" | "pin") =>
    msg?.where === w && <p className={`mt-3 text-[12.5px] ${msg.ok ? "text-emerald-300" : "text-rose-300"}`}>{msg.text}</p>;

  return (
    <>
      <h1 className="text-xl font-bold text-white">My profile</h1>
      {readOnly && <p className="rounded-md border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-[12.5px] text-amber-200">View-only: a teacher is looking at this profile, so nothing can be changed.</p>}

      <section className={card}>
        <div className="flex flex-wrap items-center gap-5">
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border border-white/15 bg-white/[0.05]">
            {p.hasPhoto ? (
              // eslint-disable-next-line @next/next/no-img-element -- private, authenticated image; next/image can't forward the session
              <img src={`/api/student/photo?v=${p.photoVersion}`} alt="Your photo" className="h-full w-full object-cover" />
            ) : (
              <span className="grid h-full w-full place-items-center text-3xl font-bold text-violet-200">
                {(p.firstName[0] ?? "?").toUpperCase()}
              </span>
            )}
            {busy === "photo" && <span className="absolute inset-0 grid place-items-center bg-black/60"><Loader2 className="h-5 w-5 animate-spin text-white" /></span>}
          </div>
          <div>
            <div className="text-[16px] font-semibold text-white">{p.firstName} {p.lastName}</div>
            <div className="mt-0.5 text-[12.5px] text-neutral-400">
              Username (mobile number): <span className="font-mono text-neutral-200">{p.studentId}</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <input ref={file} type="file" accept="image/*" hidden
                onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void upload(f); }} />
              <button disabled={readOnly || busy !== null} onClick={() => file.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/50 bg-violet-500/25 px-3.5 py-1.5 text-[12.5px] font-semibold text-violet-100 hover:bg-violet-500/35 disabled:opacity-50">
                <Camera className="h-3.5 w-3.5" /> {p.hasPhoto ? "Change photo" : "Add photo"}
              </button>
              {p.hasPhoto && (
                <button disabled={readOnly || busy !== null} onClick={removePhoto}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-[12.5px] text-neutral-300 hover:bg-white/10 disabled:opacity-50">
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              )}
            </div>
          </div>
        </div>
        {note("photo")}
        <p className="mt-3 text-[11.5px] text-neutral-500">Your teacher can see your photo. It&rsquo;s cropped square and shrunk on your device before it&rsquo;s saved.</p>
      </section>

      <ShareCard
        firstName={p.firstName}
        lastName={p.lastName}
        classSection={p.classSection}
        phone={p.studentId}
        photoSrc={p.hasPhoto ? `/api/student/photo?v=${p.photoVersion}` : null}
        readOnly={readOnly}
      />

      <form onSubmit={saveDetails} className={card}>
        <h2 className="mb-3 text-[14px] font-semibold text-white">Details</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-[12px] font-medium text-neutral-300">First name
            <input value={first} onChange={(e) => setFirst(e.target.value)} maxLength={60} disabled={readOnly} className={`${input} mt-1`} /></label>
          <label className="text-[12px] font-medium text-neutral-300">Last name
            <input value={last} onChange={(e) => setLast(e.target.value)} maxLength={60} disabled={readOnly} className={`${input} mt-1`} /></label>
          <div className="sm:col-span-2">
            <span className="text-[12px] font-medium text-neutral-300">Class {team && shift && <span className="font-mono text-violet-300">· {classCode(Number(team), Number(shift))}</span>}</span>
            <div className="mt-1 grid grid-cols-2 gap-2">
              <select value={team} onChange={(e) => setTeam(e.target.value)} disabled={readOnly} className={input}>
                <option value="" disabled>Team…</option>
                {[...TEAMS, ...(team && !TEAMS.includes(Number(team)) ? [Number(team)] : [])].map((t) => <option key={t} value={t}>Team {t}</option>)}
              </select>
              <select value={shift} onChange={(e) => setShift(e.target.value)} disabled={readOnly} className={input}>
                <option value="" disabled>Shift…</option>
                {SHIFTS.map((s) => <option key={s.n} value={s.n}>Shift {s.n} · {s.short} {s.time}</option>)}
              </select>
            </div>
          </div>
        </div>
        <button disabled={readOnly || busy !== null}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-violet-400/50 bg-violet-500/25 px-4 py-2 text-[13px] font-semibold text-violet-100 hover:bg-violet-500/35 disabled:opacity-50">
          {busy === "details" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Save details
        </button>
        {note("details")}
      </form>

      <form onSubmit={savePin} className={card}>
        <h2 className="mb-1 flex items-center gap-1.5 text-[14px] font-semibold text-white"><KeyRound className="h-4 w-4 text-violet-300" /> Change PIN</h2>
        <p className="mb-3 text-[12px] text-neutral-500">4–12 letters or digits. Don&rsquo;t share it.</p>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-[12px] font-medium text-neutral-300">Current PIN
            <input type="password" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} disabled={readOnly} className={`${input} mt-1`} /></label>
          <label className="text-[12px] font-medium text-neutral-300">New PIN
            <input type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value.replace(/[^A-Za-z0-9]/g, "").slice(0, 12))} disabled={readOnly} className={`${input} mt-1`} /></label>
          <label className="text-[12px] font-medium text-neutral-300">New PIN again
            <input type="password" autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value.replace(/[^A-Za-z0-9]/g, "").slice(0, 12))} disabled={readOnly} className={`${input} mt-1`} /></label>
        </div>
        <button disabled={readOnly || busy !== null || !cur || next.length < 4}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-violet-400/50 bg-violet-500/25 px-4 py-2 text-[13px] font-semibold text-violet-100 hover:bg-violet-500/35 disabled:opacity-50">
          {busy === "pin" ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />} Change PIN
        </button>
        {note("pin")}
        <p className="mt-3 text-[11.5px] text-neutral-500">Forgot it? Ask your teacher to reset it.</p>
      </form>
    </>
  );
}
