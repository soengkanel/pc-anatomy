"use client";

// Student sign-up as three short steps (mobile first): You → Class → PIN.
// Big tap targets, 16px inputs (no iOS zoom), inline checks, one clear action per screen.
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, Loader2 } from "lucide-react";
import type { StudentIdentity } from "@/lib/lms";
import { authRequest } from "@/lib/lms-client";
import { SHIFTS, TEAMS, classCode } from "@/lib/classes";
import { formatPhone, normalizePhone } from "@/lib/phone";
import { properName } from "@/lib/names";

const STEPS = ["You", "Class", "PIN"] as const;
const input =
  "w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3.5 text-base text-white outline-none transition-colors placeholder:text-neutral-600 focus:border-violet-400/70 focus:bg-black/40";

export function RegisterWizard({
  onSaved,
  onSignIn,
}: {
  onSaved: (s: StudentIdentity) => void;
  /** Offer "Sign in instead" (e.g. when the number is already registered). */
  onSignIn?: (phone: string) => void;
}) {
  const [step, setStep] = useState(0);
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [phone, setPhone] = useState("");
  const [team, setTeam] = useState<number | null>(null);
  const [shift, setShift] = useState<number | null>(null);
  const [pin, setPin] = useState("");
  const [again, setAgain] = useState("");
  const [show, setShow] = useState(false);
  const [tried, setTried] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [taken, setTaken] = useState(false);
  const [busy, setBusy] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  const normalized = normalizePhone(phone);
  const phoneBad = phone.trim().length > 0 && !normalized;
  const pinOk = /^[A-Za-z0-9]{4,12}$/.test(pin);
  const pinsMatch = pin === again;

  const problem = (s: number): string | null => {
    if (s === 0) {
      if (!first.trim()) return "Enter your first name.";
      if (!last.trim()) return "Enter your last name.";
      if (!normalized) return "Enter a Cambodian mobile number, like 012 345 678.";
    }
    if (s === 1 && (team === null || shift === null)) return "Pick your team and your shift.";
    if (s === 2) {
      if (!pinOk) return "Your PIN needs 4–12 letters or digits.";
      if (!pinsMatch) return "The two PINs don't match.";
    }
    return null;
  };

  // Keep each new step in view on small screens.
  useEffect(() => {
    top.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [step]);

  const next = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (busy) return;
    const why = problem(step);
    setTried(true);
    if (why) return setError(why);
    setError(null);
    setTaken(false);
    if (step < 2) {
      setStep(step + 1);
      setTried(false);
      return;
    }
    setBusy(true);
    try {
      const s = await authRequest("register", {
        firstName: properName(first),
        lastName: properName(last),
        studentId: normalized!,
        classSection: classCode(team!, shift!),
        pin,
      });
      onSaved(s);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong.";
      setError(msg);
      if (/already registered/i.test(msg)) {
        setTaken(true);
        setStep(0);
      }
      setBusy(false);
    }
  };

  const back = () => {
    setError(null);
    setTaken(false);
    setStep(Math.max(0, step - 1));
  };

  const showErr = (cond: boolean) => (tried && cond ? "border-rose-400/60" : "");

  return (
    <form onSubmit={next} className="space-y-5" noValidate>
      <div ref={top} />
      {/* Progress */}
      <ol className="flex items-center gap-2" aria-label="Progress">
        {STEPS.map((label, i) => (
          <li key={label} className="flex flex-1 items-center gap-2" aria-current={i === step ? "step" : undefined}>
            <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[12px] font-bold transition-colors ${
              i < step ? "border-violet-400 bg-violet-500 text-white" : i === step ? "border-violet-400 text-violet-200" : "border-white/15 text-neutral-500"
            }`}>
              {i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}
            </span>
            <span className={`text-[12.5px] font-medium ${i === step ? "text-white" : "text-neutral-500"}`}>{label}</span>
            {i < STEPS.length - 1 && <span className={`h-px flex-1 ${i < step ? "bg-violet-400" : "bg-white/10"}`} />}
          </li>
        ))}
      </ol>

      {/* Step 1 — you */}
      {step === 0 && (
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-white">Let&rsquo;s get you set up</h2>
            <p className="mt-0.5 text-[13px] text-neutral-400">Your mobile number is your username.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-[13px] font-medium text-neutral-300">First name
              <input value={first} onChange={(e) => setFirst(e.target.value)} onBlur={() => setFirst(properName(first))}
                autoComplete="given-name" autoFocus maxLength={60} placeholder="Sokha" className={`${input} mt-1.5 ${showErr(!first.trim())}`} />
            </label>
            <label className="block text-[13px] font-medium text-neutral-300">Last name
              <input value={last} onChange={(e) => setLast(e.target.value)} onBlur={() => setLast(properName(last))}
                autoComplete="family-name" maxLength={60} placeholder="Chan" className={`${input} mt-1.5 ${showErr(!last.trim())}`} />
            </label>
          </div>
          <label className="block text-[13px] font-medium text-neutral-300">Mobile number
            <input value={phone} onChange={(e) => setPhone(e.target.value)} onBlur={() => normalized && setPhone(formatPhone(normalized))}
              type="tel" inputMode="tel" autoComplete="tel" placeholder="012 345 678"
              aria-invalid={phoneBad || (tried && !normalized)}
              className={`${input} mt-1.5 font-mono tracking-wide ${phoneBad || showErr(!normalized) ? "border-rose-400/60" : normalized ? "border-emerald-400/50" : ""}`} />
            <span className={`mt-1.5 block min-h-[18px] text-[12.5px] ${normalized ? "text-emerald-300" : phoneBad ? "text-rose-300" : "text-neutral-500"}`}>
              {normalized ? `✓ ${formatPhone(normalized)}` : phoneBad ? "Use a Cambodian mobile number, like 012 345 678 or +855 12 345 678." : "e.g. 012 345 678"}
            </span>
          </label>
        </div>
      )}

      {/* Step 2 — class */}
      {step === 1 && (
        <div className="space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-white">Which class are you in?</h2>
            <p className="mt-0.5 text-[13px] text-neutral-400">Your teacher uses this to give you the right quizzes and exams.</p>
          </div>
          <fieldset>
            <legend className="mb-2 text-[13px] font-medium text-neutral-300">Team</legend>
            <div role="radiogroup" aria-label="Team" className="grid grid-cols-2 gap-3">
              {TEAMS.map((t) => (
                <button key={t} type="button" role="radio" aria-checked={team === t} onClick={() => setTeam(t)}
                  className={`rounded-xl border px-4 py-4 text-left transition-colors ${
                    team === t ? "border-violet-400 bg-violet-500/20 text-white" : `border-white/10 bg-white/[0.03] text-neutral-300 hover:bg-white/[0.06] ${showErr(team === null)}`
                  }`}>
                  <div className="text-[11px] uppercase tracking-widest text-neutral-500">Team</div>
                  <div className="text-2xl font-bold">{t}</div>
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 text-[13px] font-medium text-neutral-300">Shift</legend>
            <div role="radiogroup" aria-label="Shift" className="grid gap-3">
              {SHIFTS.map((s) => (
                <button key={s.n} type="button" role="radio" aria-checked={shift === s.n} onClick={() => setShift(s.n)}
                  className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors ${
                    shift === s.n ? "border-violet-400 bg-violet-500/20 text-white" : `border-white/10 bg-white/[0.03] text-neutral-300 hover:bg-white/[0.06] ${showErr(shift === null)}`
                  }`}>
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[13px] font-bold ${shift === s.n ? "bg-violet-500 text-white" : "bg-white/10 text-neutral-300"}`}>S{s.n}</span>
                  <span className="min-w-0">
                    <span className="block text-[15px] font-semibold">{s.day}</span>
                    <span className="block text-[12.5px] text-neutral-400">{s.time}</span>
                  </span>
                </button>
              ))}
            </div>
          </fieldset>
          {team !== null && shift !== null && (
            <p className="rounded-lg bg-white/[0.04] px-3 py-2 text-[13px] text-neutral-300">
              You&rsquo;ll be in <b className="font-mono text-violet-200">{classCode(team, shift)}</b>
            </p>
          )}
        </div>
      )}

      {/* Step 3 — PIN */}
      {step === 2 && (
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-white">Choose a PIN</h2>
            <p className="mt-0.5 text-[13px] text-neutral-400">You&rsquo;ll sign in with <b className="font-mono text-neutral-200">{normalized ? formatPhone(normalized) : "your number"}</b> and this PIN.</p>
          </div>
          <label className="block text-[13px] font-medium text-neutral-300">PIN
            <span className="relative mt-1.5 block">
              <input value={pin} onChange={(e) => setPin(e.target.value.replace(/[^A-Za-z0-9]/g, "").slice(0, 12))}
                type={show ? "text" : "password"} autoComplete="new-password" autoFocus placeholder="4–12 letters or digits"
                className={`${input} pr-12 ${showErr(!pinOk)}`} />
              <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide PIN" : "Show PIN"}
                className="absolute right-1.5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-lg text-neutral-400 hover:text-white">
                {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </span>
            <span className={`mt-1.5 block text-[12.5px] ${pinOk ? "text-emerald-300" : "text-neutral-500"}`}>
              {pinOk ? "✓ Good" : `${pin.length}/4 minimum · letters and digits only`}
            </span>
          </label>
          <label className="block text-[13px] font-medium text-neutral-300">Type it again
            <input value={again} onChange={(e) => setAgain(e.target.value.replace(/[^A-Za-z0-9]/g, "").slice(0, 12))}
              type={show ? "text" : "password"} autoComplete="new-password"
              className={`${input} mt-1.5 ${again && !pinsMatch ? "border-rose-400/60" : again && pinsMatch ? "border-emerald-400/50" : ""}`} />
            <span className={`mt-1.5 block min-h-[18px] text-[12.5px] ${again && pinsMatch ? "text-emerald-300" : "text-rose-300"}`}>
              {again ? (pinsMatch ? "✓ Matches" : "Doesn't match yet") : ""}
            </span>
          </label>
          <p className="rounded-lg bg-white/[0.04] px-3 py-2 text-[12.5px] text-neutral-400">
            Don&rsquo;t share your PIN. If you forget it, ask your teacher to reset it.
          </p>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-xl border border-rose-400/40 bg-rose-400/10 px-4 py-3 text-[13px] text-rose-200">
          {error}
          {taken && onSignIn && (
            <button type="button" onClick={() => onSignIn(normalized ?? phone)} className="mt-2 block font-semibold text-white underline underline-offset-2">
              Sign in with this number →
            </button>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-3 pt-1">
        {step > 0 && (
          <button type="button" onClick={back} disabled={busy}
            className="inline-flex h-12 items-center gap-1.5 rounded-xl border border-white/15 px-4 text-[14px] font-medium text-neutral-200 hover:bg-white/10 disabled:opacity-50">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
        )}
        <button type="submit" disabled={busy}
          className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-violet-400/60 bg-violet-500/40 text-[15px] font-semibold text-white transition-colors hover:bg-violet-500/55 disabled:opacity-60">
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : step === 2 ? <Check className="h-5 w-5" /> : null}
          {step === 2 ? "Create my account" : "Continue"}
          {step < 2 && !busy && <ArrowRight className="h-5 w-5" />}
        </button>
      </div>
    </form>
  );
}
