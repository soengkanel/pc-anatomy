"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BookOpen, Loader2 } from "lucide-react";
import { StudentIdentityForm } from "@/components/lms/StudentIdentityForm";
import { useStudentIdentity } from "@/lib/lms-client";
import { PortalShell, hashTab } from "./PortalShell";
import { StudentExams } from "./exams/StudentExams";
import { StudentProfile } from "./StudentProfile";
import { formatPhone } from "@/lib/phone";

const TABS = [
  { id: "home", label: "My results" },
  { id: "exams", label: "Quizzes & exams" },
  { id: "courses", label: "Courses" },
  { id: "profile", label: "Profile" },
];

export function StudentPortal({ initialTab = "home" }: { initialTab?: string }) {
  const router = useRouter();
  const { student, loading, viewAs, save, clear } = useStudentIdentity();
  const signOut = async () => {
    if (viewAs) {
      // Teacher looking in: leave the view, go back to the students list.
      const r = await fetch("/api/view-as/exit", { method: "POST" });
      const j = await r.json().catch(() => ({ redirect: "/" }));
      window.location.assign(j.redirect ?? "/");
      return;
    }
    await fetch("/api/auth/logout", { method: "POST" });
    clear();
    router.push("/");
    router.refresh();
  };
  const [tab, setTab] = useState(initialTab);
  const [photo, setPhoto] = useState<{ has: boolean; v: number }>({ has: false, v: 0 });
  const signedIn = !!student;
  useEffect(() => {
    if (!signedIn) return;
    let alive = true;
    fetch("/api/student/profile", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => alive && j?.profile && setPhoto({ has: j.profile.hasPhoto, v: j.profile.photoVersion }))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [signedIn]);

  useEffect(() => {
    const t = setTimeout(() => setTab((cur) => hashTab(TABS.map((x) => x.id), cur)), 0);
    return () => clearTimeout(t);
  }, []);

  const go = (id: string) => {
    setTab(id);
    window.history.replaceState(null, "", `#${id}`);
  };

  if (loading) {
    return (
      <PortalShell kind="student">
        <Loader2 className="mx-auto h-6 w-6 animate-spin text-neutral-400" />
      </PortalShell>
    );
  }

  if (!student) {
    return (
      <PortalShell kind="student">
        <Card>
          <h1 className="text-lg font-bold text-white">Welcome, student 👋</h1>
          <p className="mb-4 mt-1 text-[13px] text-neutral-400">
            Register once with your mobile number and a PIN, then sign in any time to see your scores.
          </p>
          <StudentIdentityForm onSaved={save} />
        </Card>
      </PortalShell>
    );
  }

  return (
    <PortalShell
      kind="student"
      userLabel={`${student.firstName} ${student.lastName} · ${student.classSection}`}
      tabs={TABS}
      active={tab}
      onTab={go}
      onSignOut={signOut}
      signOutLabel={viewAs ? "Exit view" : "Sign out"}
      center={
        <span title="Your username" className="inline-block max-w-full truncate rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[12.5px] text-neutral-200">
          {formatPhone(student.studentId)}
        </span>
      }
      avatar={
        <button onClick={() => go("profile")} title="My profile" aria-label="My profile"
          className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full border border-white/15 bg-white/[0.06] text-[12px] font-bold text-violet-200 hover:border-violet-400/60">
          {photo.has ? (
            // eslint-disable-next-line @next/next/no-img-element -- private, authenticated image
            <img src={`/api/student/photo?v=${photo.v}`} alt="" className="h-full w-full object-cover" />
          ) : (student.firstName[0] ?? "?").toUpperCase()}
        </button>
      }
    >
      {tab === "home" && <Results name={student.firstName} />}
      {tab === "exams" && <StudentExams />}
      {tab === "courses" && <CourseList />}
      {tab === "profile" && <StudentProfile onChanged={save} onPhoto={(has, v) => setPhoto({ has, v })} />}
    </PortalShell>
  );
}

type Results = {
  exams: { id: string; title: string; kind: "quiz" | "exam"; best: number; max: number; attempts: number; last: string }[];
  homework: { id: string; title: string; course: string; submitted_at: string; status: string; teacher_score: number | null; teacher_notes: string | null }[];
};

function Results({ name }: { name: string }) {
  const [data, setData] = useState<Results | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/student/results", { cache: "no-store" })
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error ?? "Could not load results.");
        if (alive) setData(j);
      })
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, []);

  if (error) return <p className="text-[13px] text-rose-300">{error}</p>;
  if (!data) return <Loader2 className="mx-auto h-6 w-6 animate-spin text-neutral-400" />;

  const pts = data.exams.reduce((a, q) => a + q.best, 0);
  const max = data.exams.reduce((a, q) => a + q.max, 0);

  return (
    <>
      <h1 className="text-xl font-bold text-white">Hi {name}!</h1>
      <div className="grid grid-cols-2 gap-3">
        <Stat label="Points" value={`${pts}`} sub={max ? `of ${max}` : "—"} />
        <Stat label="Quizzes & exams done" value={`${data.exams.length}`} />
      </div>

      <Section title="Quizzes & exams">
        {data.exams.map((q) => (
          <Row key={q.id} left={q.title} sub={`${q.kind === "exam" ? "Exam" : "Quiz"} · ${q.attempts} attempt${q.attempts > 1 ? "s" : ""} · ${new Date(q.last).toLocaleDateString()}`} right={`${q.best}/${q.max}`} />
        ))}
        {data.exams.length === 0 && <Empty>No scores yet. Your quizzes and exams are under the &ldquo;Quizzes &amp; exams&rdquo; tab.</Empty>}
      </Section>

      {data.homework.length > 0 && (
      <Section title="Homework">
        {data.homework.map((h) => (
          <div key={h.id} className="py-2.5">
            <Row
              left={h.title}
              sub={`${h.course} · ${new Date(h.submitted_at).toLocaleDateString()}`}
              right={h.status === "released" && h.teacher_score !== null ? `${h.teacher_score}` : "Submitted"}
              dim={h.status !== "released"}
            />
            {h.teacher_notes && (
              <p className="mt-1 rounded-md border border-white/10 bg-black/20 px-3 py-2 text-[12.5px] text-neutral-300">
                Teacher: {h.teacher_notes}
              </p>
            )}
          </div>
        ))}
      </Section>
      )}

    </>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <div className="text-[11px] uppercase tracking-widest text-neutral-500">{label}</div>
      <div className="mt-1 text-2xl font-bold text-white">{value}</div>
      {sub && <div className="text-[11.5px] text-neutral-500">{sub}</div>}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <h2 className="mb-1 text-[14px] font-semibold text-white">{title}</h2>
      <div className="divide-y divide-white/10">{children}</div>
    </section>
  );
}

function Row({ left, sub, right, dim }: { left: string; sub?: string; right: string; dim?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5 text-[13px]">
      <div className="min-w-0">
        <div className="truncate text-neutral-200">{left}</div>
        {sub && <div className="text-[11.5px] text-neutral-500">{sub}</div>}
      </div>
      <div className={`shrink-0 font-mono font-semibold ${dim ? "text-neutral-500" : "text-violet-200"}`}>{right}</div>
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="py-3 text-[13px] text-neutral-500">{children}</p>;
}

type CourseItem = { slug: string; title: string; subtitle: string; teacher: string; url: string };

function CourseList() {
  const [courses, setCourses] = useState<CourseItem[] | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/courses", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => alive && setCourses(j.courses ?? []))
      .catch(() => alive && setCourses([]));
    return () => {
      alive = false;
    };
  }, []);

  if (!courses) return <Loader2 className="mx-auto h-6 w-6 animate-spin text-neutral-400" />;

  return (
    <>
      <h1 className="text-xl font-bold text-white">Courses</h1>
      <div className="grid gap-3">
        {courses.map((c) => (
          <Link
            key={c.slug}
            href={c.url}
            className="group flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-violet-400/40 hover:bg-white/[0.05]"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[15px] font-semibold text-white">
                <BookOpen className="h-4 w-4 text-violet-300" />
                {c.title}
              </div>
              <div className="mt-0.5 text-[12.5px] text-neutral-400">{c.subtitle}</div>
              <div className="mt-1 text-[11.5px] text-neutral-500">Teacher: {c.teacher}</div>
            </div>
            <span className="shrink-0 text-[12px] text-violet-300 group-hover:text-violet-200">Open →</span>
          </Link>
        ))}
        {courses.length === 0 && <p className="text-[13px] text-neutral-500">Your teacher hasn&rsquo;t shared any courses yet. Check back soon.</p>}
      </div>
    </>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">{children}</div>;
}
