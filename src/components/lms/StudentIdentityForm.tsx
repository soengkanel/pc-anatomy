"use client";

// Register / sign-in form for students (mobile number + PIN). On success the server sets a signed
// session cookie and `onSaved` receives the student. Registering is a 3-step flow (RegisterWizard).

import { useState } from "react";
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import type { StudentIdentity } from "@/lib/lms";
import { authRequest } from "@/lib/lms-client";
import { RegisterWizard } from "./RegisterWizard";

const input =
  "w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3.5 text-base text-white outline-none transition-colors placeholder:text-neutral-600 focus:border-violet-400/70 focus:bg-black/40";

export function StudentIdentityForm({
  initial,
  onSaved,
  registerOnly,
}: {
  initial?: StudentIdentity | null;
  onSaved: (s: StudentIdentity) => void;
  submitLabel?: string;
  /** Hide the Sign in / Register switch (used on the unified login page). */
  registerOnly?: boolean;
}) {
  const [mode, setMode] = useState<"register" | "login">(initial ? "login" : "register");
  const [phone, setPhone] = useState(initial?.studentId ?? "");

  return (
    <div className="space-y-5">
      {!registerOnly && (
        <div role="tablist" className="grid grid-cols-2 rounded-xl border border-white/10 bg-white/[0.03] p-1 text-[14px]">
          {(["register", "login"] as const).map((m) => (
            <button key={m} role="tab" aria-selected={mode === m} type="button" onClick={() => setMode(m)}
              className={`h-10 rounded-lg font-medium transition-colors ${mode === m ? "bg-violet-500/30 text-white" : "text-neutral-400 hover:text-white"}`}>
              {m === "register" ? "Create account" : "Sign in"}
            </button>
          ))}
        </div>
      )}
      {mode === "register" ? (
        <RegisterWizard onSaved={onSaved} onSignIn={(p) => { setPhone(p); setMode("login"); }} />
      ) : (
        <SignInFields phone={phone} setPhone={setPhone} onSaved={onSaved} />
      )}
    </div>
  );
}

function SignInFields({ phone, setPhone, onSaved }: { phone: string; setPhone: (v: string) => void; onSaved: (s: StudentIdentity) => void }) {
  const [pin, setPin] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!phone.trim() || !pin) return setError("Enter your mobile number and PIN.");
    setBusy(true);
    setError(null);
    try {
      onSaved(await authRequest("login", { studentId: phone, pin }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <label className="block text-[13px] font-medium text-neutral-300">Mobile number
        <input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" autoComplete="username"
          autoFocus={!phone} placeholder="012 345 678" className={`${input} mt-1.5 font-mono tracking-wide`} />
      </label>
      <label className="block text-[13px] font-medium text-neutral-300">PIN
        <span className="relative mt-1.5 block">
          <input value={pin} onChange={(e) => setPin(e.target.value)} type={show ? "text" : "password"} autoComplete="current-password"
            autoFocus={!!phone} className={`${input} pr-12`} />
          <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide PIN" : "Show PIN"}
            className="absolute right-1.5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-lg text-neutral-400 hover:text-white">
            {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </span>
      </label>
      {error && <div role="alert" className="rounded-xl border border-rose-400/40 bg-rose-400/10 px-4 py-3 text-[13px] text-rose-200">{error}</div>}
      <button disabled={busy}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-violet-400/60 bg-violet-500/40 text-[15px] font-semibold text-white hover:bg-violet-500/55 disabled:opacity-60">
        {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <LogIn className="h-5 w-5" />} Sign in
      </button>
    </form>
  );
}
