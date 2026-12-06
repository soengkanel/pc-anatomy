"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { StudentIdentityForm } from "@/components/lms/StudentIdentityForm";

/** Same-site relative paths only (blocks open redirects). */
const safeNext = (n?: string) => (n && /^\/(?![/\\])/.test(n) ? n : undefined);

export function LoginPage({ next }: { next?: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "register">("signin");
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

  const switchTo = (m: "signin" | "register", prefill?: string) => {
    setMode(m);
    setError(null);
    if (prefill !== undefined) setId(prefill);
  };

  return (
    <div className="flex min-h-[100dvh] flex-col items-center bg-background px-4 py-8 text-foreground sm:justify-center sm:py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- small static logo */}
          <img src="/idic-logo.jpg" alt="IDIC" className="h-16 w-16 rounded-full border border-white/10 object-cover" />
          <h1 className="mt-4 text-2xl font-bold text-white">{mode === "signin" ? "Welcome back" : "Create your account"}</h1>
          <p className="mt-1 text-[14px] text-neutral-400">
            {mode === "signin" ? "Students and teachers sign in here." : "It takes about a minute."}
          </p>
        </div>

        <div role="tablist" className="mb-4 grid grid-cols-2 rounded-xl border border-white/10 bg-white/[0.03] p-1 text-[14px]">
          {([["signin", "Sign in"], ["register", "Create account"]] as const).map(([m, label]) => (
            <button key={m} role="tab" aria-selected={mode === m} onClick={() => switchTo(m)}
              className={`h-11 rounded-lg font-medium transition-colors ${mode === m ? "bg-violet-500/30 text-white" : "text-neutral-400 hover:text-white"}`}>
              {label}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
          {mode === "signin" ? (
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
