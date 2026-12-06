"use client";

// Teacher → Students → Edit: correct a student's name, mobile number, class and photo.
// (PIN has its own dialog; dropping out and deleting stay on the row.)
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Camera, Loader2, Pencil, Trash2, X } from "lucide-react";
import { SHIFTS, TEAMS, classCode, parseClass } from "@/lib/classes";
import { formatPhone } from "@/lib/phone";
import { PhotoCropper } from "./PhotoCropper";

export type EditableStudent = {
  id: string; student_id: string; first_name: string; last_name: string; class_section: string;
  has_photo?: boolean; photo_v?: number | null;
};
export type EditResult = Partial<EditableStudent>;

const field = "mt-1.5 w-full rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 text-[15px] text-white outline-none focus:border-brand-400/70";

export function EditStudentDialog({
  student,
  onSaved,
  onPhoto,
  onClose,
}: {
  student: EditableStudent;
  onSaved: (patch: EditResult) => void;
  onPhoto: (has: boolean, version: number | null) => void;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const cur = parseClass(student.class_section);
  const [first, setFirst] = useState(student.first_name);
  const [last, setLast] = useState(student.last_name);
  const [phone, setPhone] = useState(formatPhone(student.student_id));
  const [team, setTeam] = useState(cur?.team ?? 1);
  const [shift, setShift] = useState(cur?.shift ?? 1);
  const [busy, setBusy] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photo, setPhoto] = useState({ has: !!student.has_photo, v: student.photo_v ?? 0 });
  const [error, setError] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- portal needs the browser
    setMounted(true);
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    const r = await fetch(`/api/teacher/students/${student.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ edit: { firstName: first, lastName: last, studentId: phone, classSection: classCode(team, shift) } }),
    });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return setError(j.error ?? "Could not save.");
    onSaved({ first_name: j.firstName, last_name: j.lastName, student_id: j.studentId, class_section: j.classSection });
    onClose();
  };

  const [cropFile, setCropFile] = useState<File | null>(null);
  const pick = async (blob: Blob) => {
    setPhotoBusy(true);
    setError(null);
    try {
      const r = await fetch(`/api/teacher/students/${student.id}/photo`, { method: "PUT", headers: { "Content-Type": blob.type }, body: blob });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error ?? "Could not upload the photo.");
      setPhoto({ has: true, v: j.photoVersion });
      onPhoto(true, j.photoVersion);
    } catch (ex) {
      setError(ex instanceof Error ? ex.message : "Could not use that photo.");
    }
    setPhotoBusy(false);
    if (file.current) file.current.value = "";
  };

  const removePhoto = async () => {
    setPhotoBusy(true);
    const r = await fetch(`/api/teacher/students/${student.id}/photo`, { method: "DELETE" });
    setPhotoBusy(false);
    if (!r.ok) return setError("Could not remove the photo.");
    setPhoto({ has: false, v: 0 });
    onPhoto(false, null);
  };

  if (!mounted) return null;
  return (
    <>
    {createPortal(
    <div className="fixed inset-0 z-[300] grid place-items-end bg-black/70 p-0 backdrop-blur-sm sm:place-items-center sm:p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Edit student" onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-2xl border border-white/10 bg-[#0d111a] p-5 shadow-2xl sm:rounded-2xl">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-500/20 text-brand-200"><Pencil className="h-5 w-5" /></span>
          <h2 className="flex-1 text-[16px] font-semibold text-white">Edit student</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-full p-1.5 text-neutral-400 hover:bg-white/10 hover:text-white"><X className="h-4 w-4" /></button>
        </div>

        <div className="mt-4 flex items-center gap-4">
          <div className="relative h-24 w-[72px] shrink-0 overflow-hidden rounded-lg border-2 border-white/20 bg-white/[0.06]">
            {!photo.has && <span className="grid h-full w-full place-items-center text-3xl font-bold text-brand-300/80">{(first[0] ?? "?").toUpperCase()}</span>}
            {photo.has && (
              // eslint-disable-next-line @next/next/no-img-element -- private, authenticated image
              <img src={`/api/teacher/students/${student.id}/photo?v=${photo.v}`} alt="" className="absolute inset-0 h-full w-full object-cover object-[50%_20%]" />
            )}
            {photoBusy && <span className="absolute inset-0 grid place-items-center bg-black/60"><Loader2 className="h-5 w-5 animate-spin text-white" /></span>}
          </div>
          <div className="flex flex-col gap-2">
            <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (file.current) file.current.value = ""; if (f) setCropFile(f); }} />
            <button type="button" onClick={() => file.current?.click()} disabled={photoBusy}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-[12.5px] text-neutral-200 hover:bg-white/10 disabled:opacity-50">
              <Camera className="h-3.5 w-3.5" /> {photo.has ? "Change photo" : "Add photo"}
            </button>
            {photo.has && (
              <button type="button" onClick={() => void removePhoto()} disabled={photoBusy}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 px-3 py-1.5 text-[12.5px] text-rose-300 hover:bg-rose-500/15 disabled:opacity-50">
                <Trash2 className="h-3.5 w-3.5" /> Remove photo
              </button>
            )}
          </div>
        </div>

        <form onSubmit={save} className="mt-4 space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-[13px] font-medium text-neutral-300">First name
              <input value={first} onChange={(e) => setFirst(e.target.value)} maxLength={60} required autoComplete="off" className={field} />
            </label>
            <label className="block text-[13px] font-medium text-neutral-300">Last name
              <input value={last} onChange={(e) => setLast(e.target.value)} maxLength={60} required autoComplete="off" className={field} />
            </label>
          </div>
          <label className="block text-[13px] font-medium text-neutral-300">Mobile number (their sign-in ID)
            <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" required autoComplete="off" className={`${field} font-mono`} />
            <span className="mt-1 block text-[12px] text-neutral-500">Tell the student if you change it: they sign in with this number.</span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-[13px] font-medium text-neutral-300">Team
              <select value={team} onChange={(e) => setTeam(Number(e.target.value))} className={field}>
                {[...new Set([...TEAMS, cur?.team ?? 1])].sort().map((t) => <option key={t} value={t}>Team {t}</option>)}
              </select>
            </label>
            <label className="block text-[13px] font-medium text-neutral-300">Shift
              <select value={shift} onChange={(e) => setShift(Number(e.target.value))} className={field}>
                {SHIFTS.map((sh) => <option key={sh.n} value={sh.n}>{sh.short} · {sh.time}</option>)}
              </select>
            </label>
          </div>
          {error && <p role="alert" className="rounded-lg border border-rose-400/40 bg-rose-400/10 px-3 py-2 text-[13px] text-rose-200">{error}</p>}
          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onClose} className="h-12 flex-1 rounded-xl border border-white/15 text-[14px] text-neutral-200 hover:bg-white/10">Cancel</button>
            <button disabled={busy} className="inline-flex h-12 flex-[1.4] items-center justify-center gap-2 rounded-xl border border-brand-400/60 bg-brand-500/40 text-[15px] font-semibold text-white hover:bg-brand-500/55 disabled:opacity-50">
              {busy && <Loader2 className="h-5 w-5 animate-spin" />} Save changes
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
    )}
    {cropFile && <PhotoCropper file={cropFile} onCancel={() => setCropFile(null)} onDone={async (b) => { setCropFile(null); await pick(b); }} />}
    </>
  );
}
