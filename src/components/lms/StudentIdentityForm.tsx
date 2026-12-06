"use client";

// Register / sign-in form for students (mobile number + PIN). On success the
// server sets a signed session cookie and `onSaved` receives the student.

import { useState } from "react";
import { GraduationCap, IdCard, Check, Loader2 } from "lucide-react";
import type { StudentIdentity } from "@/lib/lms";
import { authRequest } from "@/lib/lms-client";
import { SHIFTS, TEAMS, classCode } from "@/lib/classes";

export function StudentIdentityForm({
  initial,
  onSaved,
  submitLabel,
  registerOnly,
}: {
  initial?: StudentIdentity | null;
  onSaved: (s: StudentIdentity) => void;
  submitLabel?: string;
  /** Hide the Sign in tab (used on the unified login page). */
  registerOnly?: boolean;
}) {
  const [mode, setMode] = useState<"register" | "login">(initial ? "login" : "register");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [studentId, setStudentId] = useState(initial?.studentId ?? "");
  const [team, setTeam] = useState("");
  const [shift, setShift] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setBusy(true);
    try {
      if (mode === "register" && (!team || !shift)) {
        throw new Error("Choose your team and shift.");
      }
      const classSection = team && shift ? classCode(Number(team), Number(shift)) : "";
      const s =
        mode === "register"
          ? await authRequest("register", { firstName, lastName, studentId, classSection, pin })
          : await authRequest("login", { studentId, pin });
      onSaved(s);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="flex items-center gap-2 text-[13px] font-semibold text-white">
        <IdCard className="h-4 w-4 text-violet-300" />
        {mode === "register" ? "Create your student account" : "Sign in"}
      </div>

      <div className={`${registerOnly ? "hidden" : "inline-flex"} rounded-full border border-white/10 bg-white/[0.03] p-0.5 text-[12px]`}>
        {(["register", "login"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setMode(m);
              setError(null);
            }}
            className={`rounded-full px-3 py-1 font-medium transition-colors ${
              mode === m ? "bg-violet-500/30 text-violet-100" : "text-neutral-400 hover:text-white"
            }`}
          >
            {m === "register" ? "Register" : "Sign in"}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {mode === "register" && (
          <>
            <Field label="First name" value={firstName} onChange={setFirstName} autoFocus />
            <Field label="Last name" value={lastName} onChange={setLastName} />
          </>
        )}
        <Field label="Mobile number" value={studentId} onChange={setStudentId} autoFocus={mode === "login"} placeholder="012 345 678" phone />
        {mode === "register" && (
          <div className="flex flex-col gap-1 text-[12px]">
            <span className="font-medium text-neutral-300">
              Class {team && shift ? <span className="font-mono text-violet-300">· {classCode(Number(team), Number(shift))}</span> : null}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={team}
                onChange={(e) => setTeam(e.target.value)}
                aria-label="Team"
                className="rounded-md border border-white/10 bg-black/30 px-2 py-1.5 text-[13px] text-white outline-none focus:border-violet-400/60"
              >
                <option value="">Team…</option>
                {TEAMS.map((t) => (
                  <option key={t} value={t}>
                    Team {t}
                  </option>
                ))}
              </select>
              <select
                value={shift}
                onChange={(e) => setShift(e.target.value)}
                aria-label="Shift"
                className="rounded-md border border-white/10 bg-black/30 px-2 py-1.5 text-[13px] text-white outline-none focus:border-violet-400/60"
              >
                <option value="">Shift…</option>
                {SHIFTS.map((s) => (
                  <option key={s.n} value={s.n}>
                    Shift {s.n} · {s.short} {s.time}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
        <Field
          label={mode === "register" ? "Choose a PIN (4–12 letters/digits)" : "PIN"}
          value={pin}
          onChange={setPin}
          password
        />
      </div>

      {error && (
        <div className="rounded-md border border-rose-400/40 bg-rose-400/10 px-3 py-2 text-[12.5px] text-rose-200">
          {error}
        </div>
      )}

      <div className="flex items-center gap-2 pt-1">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/50 bg-violet-500/25 px-4 py-2 text-[12.5px] font-semibold text-violet-100 transition-colors hover:bg-violet-500/35 disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
          {submitLabel ?? (mode === "register" ? "Register & continue" : "Sign in")}
        </button>
        <span className="text-[11px] text-neutral-500">
          <GraduationCap className="mr-1 inline h-3 w-3" />
          Your PIN keeps others from using your ID. Don&rsquo;t share it.
        </span>
      </div>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  autoFocus,
  placeholder,
  password,
  phone,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoFocus?: boolean;
  placeholder?: string;
  password?: boolean;
  phone?: boolean;
}) {
  return (
    <label className="flex flex-col gap-1 text-[12px]">
      <span className="font-medium text-neutral-300">{label}</span>
      <input
        type={password ? "password" : "text"}
        autoComplete={password ? "current-password" : phone ? "tel" : "off"}
        inputMode={phone ? "tel" : undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoFocus={autoFocus}
        placeholder={placeholder}
        className="rounded-md border border-white/10 bg-black/30 px-3 py-1.5 text-[13px] text-white outline-none transition-colors placeholder:text-neutral-600 focus:border-violet-400/60"
      />
    </label>
  );
}
