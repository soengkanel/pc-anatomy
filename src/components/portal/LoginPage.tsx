"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, Check, Eye, EyeOff, KeyRound, Loader2, LogIn } from "lucide-react";
import { StudentIdentityForm } from "@/components/lms/StudentIdentityForm";
import { useHash } from "@/lib/use-hash";

/** Same-site relative paths only (blocks open redirects). */
const safeNext = (n?: string) => (n && /^\/(?![/\\])/.test(n) ? n : undefined);

export function LoginPage({ next }: { next?: string }) {
  const router = useRouter();
  // #signin · #register · #forgot — shareable links to each view.
  const [mode, setMode] = useHash(["signin", "register", "forgot"] as const, "signin", {
    signup: "register", create: "register", "create-account": "register", "forgot-pin": "forgot", "reset-pin": "forgot", reset: "forgot",
  });
  const [sent, setSent] = useState(false);
  const [id, setId] = useState("");
  const [secret, setSecret] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showPin, setShowPin] = useState(false);

  const go = (role: "student" | "teacher", redirect: string) => {
    const n = safeNext(next);
    // Teachers always land in their portal; students may resume where they were.
    router.push(role === "student" && n ? n : redirect);
    router.refresh();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, secret }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "Sign-in failed.");
      go(j.role, j.redirect);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed.");
      setBusy(false);
    }
  };

  const switchTo = (m: "signin" | "register" | "forgot", prefill?: string) => {
    setMode(m);
    setError(null);
    setSent(false);
    if (prefill !== undefined) setId(prefill);
  };

  const forgot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/forgot-pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: id }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "Could not send the request.");
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the request.");
    }
    setBusy(false);
  };

  return (
    <div className="flex min-h-[100dvh] flex-col items-center bg-background px-4 py-8 text-foreground sm:justify-center sm:py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- small static logo */}
          <img src="/idic-logo.jpg" alt="IDIC" className="h-16 w-16 rounded-full border border-white/10 object-cover" />
          <h1 className="mt-4 text-2xl font-bold text-white">{mode === "signin" ? "Welcome back" : mode === "forgot" ? "Forgot your PIN?" : "Create your account"}</h1>
          <p className="mt-1 text-[14px] text-neutral-400">
            {mode === "signin" ? "Students and teachers sign in here." : mode === "forgot" ? "Your teacher will give you a new one." : "It takes about a minute."}
          </p>
        </div>

        <div role="tablist" className="mb-4 grid grid-cols-2 rounded-xl border border-white/10 bg-white/[0.03] p-1 text-[14px]">
          {([["signin", "Sign in"], ["register", "Create account"]] as const).map(([m, label]) => (
            <button key={m} role="tab" aria-selected={mode === m || (m === "signin" && mode === "forgot")} onClick={() => switchTo(m)}
              className={`h-11 rounded-lg font-medium transition-colors ${mode === m || (m === "signin" && mode === "forgot") ? "bg-violet-500/30 text-white" : "text-neutral-400 hover:text-white"}`}>
              {label}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
          {mode === "forgot" ? (
            sent ? (
              <div className="space-y-4 text-center">
                <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-400/15 text-emerald-300"><Check className="h-6 w-6" /></div>
                <h2 className="text-lg font-semibold text-white">Request sent</h2>
                <p className="text-[14px] text-neutral-400">
                  Your teacher can see it now. Ask them for your new PIN, then sign in with your mobile number.
                </p>
                <button onClick={() => switchTo("signin")}
                  className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-violet-400/60 bg-violet-500/40 text-[15px] font-semibold text-white hover:bg-violet-500/55">
                  Back to sign in
                </button>
              </div>
            ) : (
              <form onSubmit={forgot} className="space-y-4" noValidate>
                <p className="text-[13.5px] text-neutral-400">Enter the mobile number you registered with. We&rsquo;ll let your teacher know you need a new PIN.</p>
                <label className="block text-[13px] font-medium text-neutral-300">Mobile number
                  <input value={id} onChange={(e) => setId(e.target.value)} autoFocus type="tel" inputMode="tel" autoComplete="tel"
                    placeholder="012 345 678" className={`${field} mt-1.5 font-mono tracking-wide`} />
                </label>
                {error && <div role="alert" className="rounded-xl border border-rose-400/40 bg-rose-400/10 px-4 py-3 text-[13px] text-rose-200">{error}</div>}
                <button disabled={busy || !id.trim()}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-violet-400/60 bg-violet-500/40 text-[15px] font-semibold text-white hover:bg-violet-500/55 disabled:opacity-60">
                  {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <KeyRound className="h-5 w-5" />} Ask my teacher to reset it
                </button>
                <button type="button" onClick={() => switchTo("signin")} className="block w-full text-center text-[13px] text-neutral-400 hover:text-white">Back to sign in</button>
              </form>
            )
          ) : mode === "signin" ? (
            <form onSubmit={submit} className="space-y-4" noValidate>
              <label className="block text-[13px] font-medium text-neutral-300">Mobile number or teacher username
                <input value={id} onChange={(e) => setId(e.target.value)} autoFocus autoCapitalize="none" autoComplete="username"
                  inputMode="text" placeholder="012 345 678" className={`${field} mt-1.5`} />
              </label>
              <label className="block text-[13px] font-medium text-neutral-300">PIN or password
                <span className="relative mt-1.5 block">
                  <input type={showPin ? "text" : "password"} value={secret} onChange={(e) => setSecret(e.target.value)}
                    autoComplete="current-password" className={`${field} pr-12`} />
                  <button type="button" onClick={() => setShowPin((v) => !v)} aria-label={showPin ? "Hide PIN" : "Show PIN"}
                    className="absolute right-1.5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-lg text-neutral-400 hover:text-white">
                    {showPin ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </span>
              </label>
              {error && <div role="alert" className="rounded-xl border border-rose-400/40 bg-rose-400/10 px-4 py-3 text-[13px] text-rose-200">{error}</div>}
              <button disabled={busy}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-violet-400/60 bg-violet-500/40 text-[15px] font-semibold text-white transition-colors hover:bg-violet-500/55 disabled:opacity-60">
                {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <LogIn className="h-5 w-5" />} Sign in
              </button>
              <button type="button" onClick={() => switchTo("forgot", id)} className="block w-full text-center text-[13px] font-medium text-violet-300 hover:text-violet-200">
                Forgot your PIN?
              </button>
              <p className="text-center text-[13px] text-neutral-400">
                New here?{" "}
                <button type="button" onClick={() => switchTo("register")} className="font-semibold text-violet-300 hover:text-violet-200">Create an account</button>
              </p>
            </form>
          ) : (
            <StudentIdentityForm registerOnly onSaved={() => go("student", "/student")} />
          )}
        </div>

        <div className="mt-5 flex items-center justify-center gap-5 text-[13px] text-neutral-400">
          {mode === "register" && (
            <button type="button" onClick={() => switchTo("signin")} className="hover:text-white">Already registered? Sign in</button>
          )}
          <Link href="/home" className="inline-flex items-center gap-1.5 hover:text-white">
            <BookOpen className="h-4 w-4" /> Browse courses
          </Link>
        </div>
      </div>
    </div>
  );
}

const field =
  "w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3.5 text-base text-white outline-none transition-colors placeholder:text-neutral-600 focus:border-violet-400/70 focus:bg-black/40";
