"use client";

// Career roadmap, drawn as a mind map: one root, a branch per job, and the
// detail folded away until a branch is opened. Short on purpose — a student
// should see every option in Cambodia on one screen before reading a word.
//
// Plain academic styling, matching /profile: serif headings, mono labels,
// hairline rules, no decoration.

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, BookOpen, Plus, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/lecture/ThemeToggle";
import {
  BASICS,
  JOB_SITES,
  NATIONAL_PLAN,
  OTHER_JOBS,
  PATHS,
  SECTORS,
  STUDY_HERE,
  TIPS,
  type Path,
  type RoadmapLink,
  type SectorId,
} from "@/lib/career-roadmap";

// Geist has no Khmer glyphs; use the Noto stack for Khmer lines.
const KHMER_FONT =
  "var(--font-noto-khmer), 'Noto Sans Khmer', 'Khmer OS Battambang', sans-serif";

const SECTOR_SHORT: Record<SectorId, string> = Object.fromEntries(
  SECTORS.map((s) => [s.id, s.short]),
) as Record<SectorId, string>;

export function CareerRoadmapPage() {
  // Accordion: at most one branch open, so the map stays readable.
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <TopBar />

      <main className="mx-auto max-w-3xl px-5 pb-24 pt-24 sm:px-8">
        <Header />
        <JobMap openId={openId} onToggle={setOpenId} />
        <SectorMap />
        <Appendix />
        <Plan />
        <Footer />
      </main>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── */

function TopBar() {
  return (
    <div className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[#0a0d14]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[13px] text-neutral-300 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Home</span>
        </Link>
        <div className="flex items-center gap-4 text-[13px]">
          <Link
            href="/lecture"
            className="inline-flex items-center gap-1.5 text-neutral-400 transition-colors hover:text-white"
          >
            <BookOpen className="h-3.5 w-3.5" />
            IT course
          </Link>
          <ThemeToggle className="border-white/10 bg-transparent px-2 text-neutral-400" />
        </div>
      </div>
    </div>
  );
}

function Header() {
  return (
    <header>
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-neutral-500">
        Career roadmap
      </p>
      <h1 className="mt-3 font-serif text-4xl font-normal leading-tight tracking-tight text-white sm:text-5xl">
        IT careers in Cambodia
      </h1>
      <p
        className="mt-2 text-[14px] text-neutral-400"
        style={{ fontFamily: KHMER_FONT }}
      >
        មុខរបរ IT នៅកម្ពុជា
      </p>
      <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-neutral-300">
        Eight jobs that are hired for here. Open one to see what to learn, in
        what order, and who employs it.
      </p>
    </header>
  );
}

/* ── Mind-map primitives ────────────────────────────────────── */

// The root of a map: a labelled node the branches hang from.
function Root({ label, note }: { label: string; note: string }) {
  return (
    <div className="relative">
      <div className="inline-flex flex-col rounded-xl border border-accent/40 bg-accent-soft px-4 py-2.5">
        <span className="font-serif text-[17px] text-white">{label}</span>
        <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-accent-bright">
          {note}
        </span>
      </div>
    </div>
  );
}

// Branches hang off a single spine, each joined by a short elbow.
function Branches({ children }: { children: React.ReactNode }) {
  return (
    <ul className="relative ml-4 mt-0 border-l border-white/15 pl-6 sm:ml-6 sm:pl-8">
      {children}
    </ul>
  );
}

function Branch({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <li className={cn("relative py-2", className)}>
      {/* elbow joining the spine to this node */}
      <span
        aria-hidden="true"
        className="absolute left-[-24px] top-[26px] w-6 border-t border-white/15 sm:left-[-32px] sm:w-8"
      />
      {children}
    </li>
  );
}

/* ── Map 1: which job ───────────────────────────────────────── */

function JobMap({
  openId,
  onToggle,
}: {
  openId: string | null;
  onToggle: (id: string | null) => void;
}) {
  return (
    <section className="mt-10 border-t border-white/10 pt-8">
      <Root label="Study IT" note="Pick one branch" />
      <Branches>
        {PATHS.map((path) => (
          <Branch key={path.id}>
            <PathNode
              path={path}
              open={openId === path.id}
              onToggle={() => onToggle(openId === path.id ? null : path.id)}
            />
          </Branch>
        ))}
      </Branches>
    </section>
  );
}

function PathNode({
  path,
  open,
  onToggle,
}: {
  path: Path;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border transition-colors",
        open
          ? "border-accent/40 bg-white/[0.04]"
          : "border-white/10 bg-white/[0.02] hover:border-accent/30",
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-start gap-3 px-4 py-3 text-left"
      >
        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-white/15 text-neutral-400">
          {open ? <Minus className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
        </span>

        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-baseline gap-x-2.5">
            <span className="font-serif text-[17px] text-white">
              {path.jobName}
            </span>
            <span className="font-mono text-[10.5px] uppercase tracking-wider text-accent-bright">
              {path.demand}
            </span>
          </span>
          <span
            className="mt-0.5 block text-[12px] text-neutral-500"
            style={{ fontFamily: KHMER_FONT }}
          >
            {path.jobNameKm}
          </span>
          <span className="mt-1.5 block font-mono text-[11.5px] text-neutral-500">
            {path.sectors.map((id) => SECTOR_SHORT[id]).join(" · ")}
          </span>
        </span>
      </button>

      {open && <PathDetail path={path} />}
    </div>
  );
}

function PathDetail({ path }: { path: Path }) {
  return (
    <div className="border-t border-white/10 px-4 pb-4 pt-3">
      <p className="text-[14px] leading-relaxed text-neutral-300">{path.what}</p>

      {/* Three steps, as sub-branches */}
      <Branches>
        {path.steps.map((step, i) => (
          <Branch key={step.title} className="py-1.5">
            <div className="pt-1">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-mono text-[11px] text-neutral-500">
                  {i + 1}
                </span>
                <span className="text-[14px] text-white">{step.title}</span>
                <span className="font-mono text-[11px] text-neutral-500">
                  {step.when}
                </span>
              </div>
              <p className="mt-0.5 text-[12.5px] text-neutral-400">
                {step.learn.join(" · ")}
              </p>
              <p className="mt-0.5 text-[12.5px] text-neutral-500">
                Make: <span className="text-neutral-300">{step.make}</span>
              </p>
            </div>
          </Branch>
        ))}
      </Branches>

      <Fact label="Who hires it here" text={path.market.hiring} />
      <Fact label="What gets you hired" text={path.market.edge} />
      <Fact label="National plan" text={path.market.policy} />

      <div className="mt-3 flex flex-wrap gap-1.5">
        {path.searchFor.map((t) => (
          <span
            key={t}
            className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-neutral-300"
          >
            {t}
          </span>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
        {path.links.map((l) => (
          <LinkText key={l.href + l.label} link={l} />
        ))}
      </div>
    </div>
  );
}

function Fact({ label, text }: { label: string; text: string }) {
  return (
    <div className="mt-3">
      <div className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-neutral-500">
        {label}
      </div>
      <p className="mt-0.5 text-[13px] leading-relaxed text-neutral-300">
        {text}
      </p>
    </div>
  );
}

/* ── Map 2: who hires ───────────────────────────────────────── */

function SectorMap() {
  return (
    <section className="mt-12 border-t border-white/10 pt-8">
      <Root label="Who hires IT" note="Cambodian employers" />
      <Branches>
        {SECTORS.map((s) => (
          <Branch key={s.id}>
            <div className="pt-1">
              <div className="flex flex-wrap items-baseline gap-x-2.5">
                <span className="font-serif text-[16px] text-white">
                  {s.name}
                </span>
                <span
                  className="text-[12px] text-neutral-500"
                  style={{ fontFamily: KHMER_FONT }}
                >
                  {s.nameKm}
                </span>
              </div>
              <p className="mt-1 text-[13px] leading-relaxed text-neutral-400">
                {s.what}
              </p>
              <p className="mt-1 font-mono text-[11.5px] text-neutral-500">
                Hires: {s.hires}
              </p>
            </div>
          </Branch>
        ))}
      </Branches>
    </section>
  );
}

/* ── Short appendix: before, where to study, how to get hired ── */

function Appendix() {
  return (
    <section className="mt-12 grid gap-8 border-t border-white/10 pt-8 sm:grid-cols-2">
      <Column label="Before any path">
        {BASICS.map((b) => (
          <Item key={b.title} title={b.title} text={b.why} links={b.links} />
        ))}
      </Column>

      <Column label="Study it in Cambodia">
        {STUDY_HERE.map((o) => (
          <Item key={o.name} title={o.name} text={o.what} links={[o.link]} />
        ))}
      </Column>

      <Column label="Other IT jobs">
        {OTHER_JOBS.map((j) => (
          <Item key={j.title} title={j.title} text={j.what} links={[j.link]} />
        ))}
      </Column>

      <Column label="Whatever you pick">
        {TIPS.map((t) => (
          <Item key={t.title} title={t.title} text={t.text} />
        ))}
      </Column>
    </section>
  );
}

function Column({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-neutral-500">
        {label}
      </h2>
      <div className="mt-3 space-y-4">{children}</div>
    </div>
  );
}

function Item({
  title,
  text,
  links,
}: {
  title: string;
  text: string;
  links?: RoadmapLink[];
}) {
  return (
    <div>
      <div className="text-[14px] text-white">{title}</div>
      <p className="mt-0.5 text-[13px] leading-relaxed text-neutral-400">
        {text}
      </p>
      {links && links.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
          {links.map((l) => (
            <LinkText key={l.href + l.label} link={l} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ── The published national plan ────────────────────────────── */

function Plan() {
  return (
    <section className="mt-12 border-t border-white/10 pt-8">
      <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-neutral-500">
        The national plan behind these jobs
      </h2>
      <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-neutral-400">
        The government has published what it intends to build. It is the
        clearest forecast of where hiring goes next, and it is free to read.
      </p>

      <ul className="mt-4 space-y-3">
        {NATIONAL_PLAN.map((item) => (
          <li key={item.title} className="sm:flex sm:gap-4">
            <span className="block shrink-0 font-mono text-[11.5px] text-neutral-500 sm:w-28 sm:pt-0.5">
              {item.period}
            </span>
            <span className="block">
              <span className="block text-[14px] text-white">{item.title}</span>
              <span className="mt-0.5 block text-[13px] leading-relaxed text-neutral-400">
                {item.meansForYou}
              </span>
              <span className="mt-1 block">
                <LinkText link={item.link} />
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────── */

function LinkText({ link }: { link: RoadmapLink }) {
  const className =
    "inline-flex items-center gap-1 text-[12.5px] text-accent-bright underline decoration-accent/30 underline-offset-4 transition-colors hover:decoration-accent";

  if (link.external) {
    return (
      <a href={link.href} target="_blank" rel="noreferrer" className={className} title={link.note}>
        {link.label}
        <ArrowUpRight className="h-3 w-3 opacity-70" />
      </a>
    );
  }
  return (
    <Link href={link.href} className={className} title={link.note}>
      {link.label}
    </Link>
  );
}

function Footer() {
  return (
    <footer className="mt-12 border-t border-white/10 pt-6">
      <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-neutral-500">
        Where the jobs are posted
      </h2>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
        {JOB_SITES.map((s) => (
          <LinkText key={s.href} link={s} />
        ))}
      </div>
      <p className="mt-6 text-[12.5px] text-neutral-500">
        IDIC · Introduction to Information Technology
      </p>
    </footer>
  );
}
