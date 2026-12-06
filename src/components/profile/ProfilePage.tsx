"use client";

// Instructor profile — styled as a simple academic faculty page:
// portrait, a short biography, then a CV-style run of education,
// experience, expertise, and the course taught. Deliberately plain:
// no decorative gradients or emoji, so the credentials carry the page.

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, BookOpen, Mail } from "lucide-react";

// lucide-react at this version doesn't ship a LinkedIn glyph, so use the
// official brand mark inline. Simple, and no extra dependency surface.
function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.95v5.66H9.36V9h3.41v1.56h.05c.48-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zm1.78 13.02H3.56V9h3.56v11.45zM22.23 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.23 0z" />
    </svg>
  );
}

const NAME = "Kanel Soeng";
const INITIALS = "KS";
const LINKEDIN_URL = "https://www.linkedin.com/in/kanel-soeng/";
const EMAIL = "soengkanel@gmail.com";

// Instructor portrait (public/my_photo.png, 800x800). If the file is ever
// missing the portrait falls back to initials rather than a broken image.
const PHOTO = "/my_photo.png";

const EDUCATION = [
  {
    degree: "Engineer’s Degree in Computer Science",
    year: "2007",
  },
];

// Most recent first.
const EXPERIENCE = [
  {
    role: "Technical Consultant & Team Lead",
    org: "Next Generation Distribution",
    period: "2024 — present",
  },
  {
    role: "Big Data Engineer",
    org: "AMK Bank",
    period: "2018 — 2020",
    note: "Olga Award for Excellence & Innovation, 2018",
  },
  {
    role: "Dean, Faculty of IT",
    org: "DUC",
    period: "2018 — 2020",
  },
  {
    role: "Professor Assistant",
    org: "UTE",
    period: "2018 — 2020",
  },
  {
    role: "Technical Project Manager",
    org: "KhmerDev",
    period: "2015 — 2017",
  },
  {
    role: "Software Engineer",
    org: "Cegid — banking software",
    period: "2007 — 2012",
    place: "Paris, France",
  },
];

const EXPERTISE = [
  "Big data",
  "Business intelligence",
  "Machine learning",
  "Banking systems",
];

const COURSE_TOPICS = [
  "Hardware",
  "Software",
  "Networking",
  "The Web",
  "Cybersecurity",
  "Artificial intelligence",
];

const TEACHING = [
  {
    title: "Learn by seeing",
    text: "Big pictures, small words. If you can picture it, you understand it.",
  },
  {
    title: "No silly questions",
    text: "The question you're afraid to ask is usually the one everyone else has too.",
  },
  {
    title: "Build things",
    text: "You learn IT by touching keyboards, not by memorising slides.",
  },
  {
    title: "Learn together",
    text: "We move at the pace of the class — nobody gets left behind.",
  },
];

export function ProfilePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <TopBar />

      <main className="mx-auto max-w-3xl px-5 pb-24 pt-24 sm:px-8">
        <Header />
        <Biography />
        <Education />
        <Experience />
        <Expertise />
        <Course />
        <Teaching />
        <Contact />
        <Footer />
      </main>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── */

function TopBar() {
  return (
    <div className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[#0a0d14]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-3 sm:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[13px] text-neutral-300 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to home</span>
        </Link>
        <Link
          href="/lecture"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1.5 text-[12.5px] font-medium text-white transition-all hover:border-accent/50 hover:bg-white/10"
        >
          <BookOpen className="h-3.5 w-3.5" />
          Go to lecture
        </Link>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── */

// Portrait photo. Falls back to initials if public/profile.jpg isn't there yet.
function Portrait() {
  const [failed, setFailed] = useState(false);

  return (
    <div className="h-44 w-36 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] sm:h-52 sm:w-40">
      {failed ? (
        <div
          aria-hidden="true"
          className="flex h-full w-full items-center justify-center font-serif text-4xl text-neutral-500"
        >
          {INITIALS}
        </div>
      ) : (
        <Image
          src={PHOTO}
          alt={`Portrait of ${NAME}`}
          width={400}
          height={400}
          className="h-full w-full object-cover object-top"
          onError={() => setFailed(true)}
          priority
        />
      )}
    </div>
  );
}

function Header() {
  return (
    <header className="flex flex-col items-center gap-6 text-center sm:flex-row sm:items-end sm:gap-8 sm:text-left">
      <Portrait />

      <div>
        <h1 className="font-serif text-4xl font-normal leading-tight tracking-tight text-white sm:text-[2.75rem]">
          {NAME}
        </h1>
        <p className="mt-2 text-[15px] text-neutral-300">
          Instructor, Introduction to Information Technology
        </p>
        <p className="text-[14px] text-neutral-400">
          IDIC · Phnom Penh, Cambodia
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] sm:justify-start">
          <a
            href={`mailto:${EMAIL}`}
            className="inline-flex items-center gap-1.5 text-neutral-300 underline decoration-accent/30 underline-offset-4 transition-colors hover:text-white hover:decoration-accent"
          >
            <Mail className="h-3.5 w-3.5" />
            {EMAIL}
          </a>
          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-neutral-300 underline decoration-accent/30 underline-offset-4 transition-colors hover:text-white hover:decoration-accent"
          >
            <LinkedinIcon className="h-3.5 w-3.5" />
            LinkedIn
          </a>
        </div>
      </div>
    </header>
  );
}

/* ─────────────────────────────────────────────────────────── */

// Every section below the header shares this shape: a small label in the
// left gutter on wide screens, content on the right.
function Section({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-white/10 py-8 sm:grid sm:grid-cols-[150px_1fr] sm:gap-8">
      <h2 className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-neutral-500 sm:mb-0 sm:pt-1">
        {label}
      </h2>
      <div>{children}</div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────── */

function Biography() {
  return (
    <div className="mt-10">
      <Section label="Biography">
        <p className="text-[15px] leading-relaxed text-neutral-300">
          I have spent nearly 20 years in software engineering, data engineering
          and technology leadership — building banking software, running data
          platforms, and leading technical teams. Alongside that I have worked in
          higher education, as Dean of the Faculty of IT at DUC and as a
          professor assistant at UTE. What began as curiosity about how computers
          actually work became a career, and then a reason to teach.
        </p>
        <p className="mt-4 text-[15px] leading-relaxed text-neutral-300">
          At <span className="text-white">IDIC</span> I teach{" "}
          <span className="text-white">
            Introduction to Information Technology
          </span>
          , a course written for students who have never opened a computer case
          and who finish the semester talking confidently about processors,
          networks, and AI. My aim for every class is simple: you leave less
          afraid of technology, and a little more excited by it.
        </p>
      </Section>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── */

function Education() {
  return (
    <Section label="Education">
      <ul className="space-y-4">
        {EDUCATION.map((e) => (
          <li key={e.degree} className="sm:flex sm:gap-4">
            <span className="block font-mono text-[12.5px] text-neutral-500 sm:w-24 sm:shrink-0 sm:pt-0.5">
              {e.year}
            </span>
            <span className="block text-[15px] text-white">{e.degree}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/* ─────────────────────────────────────────────────────────── */

function Experience() {
  return (
    <Section label="Experience">
      <ul className="space-y-5">
        {EXPERIENCE.map((job) => (
          <li key={`${job.org}-${job.period}`} className="sm:flex sm:gap-4">
            <span className="block font-mono text-[12.5px] text-neutral-500 sm:w-24 sm:shrink-0 sm:pt-0.5">
              {job.period}
            </span>
            <span className="block">
              <span className="block text-[15px] text-white">{job.role}</span>
              <span className="block text-[13.5px] text-neutral-400">
                {job.org}
                {job.place && (
                  <span className="text-neutral-500"> · {job.place}</span>
                )}
              </span>
              {job.note && (
                <span className="mt-1 block text-[13px] italic text-accent-bright">
                  {job.note}
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/* ─────────────────────────────────────────────────────────── */

function Expertise() {
  return (
    <Section label="Expertise">
      <p className="text-[15px] leading-relaxed text-neutral-300">
        {EXPERTISE.join(" · ")}
      </p>
    </Section>
  );
}

/* ─────────────────────────────────────────────────────────── */

function Course() {
  return (
    <Section label="Course taught">
      <div className="text-[15px] text-white">
        Introduction to Information Technology
      </div>
      <ol className="mt-3 space-y-1.5 text-[14px] text-neutral-300">
        {COURSE_TOPICS.map((topic, i) => (
          <li key={topic} className="flex gap-3">
            <span className="font-mono text-[12.5px] text-neutral-500">
              {String(i + 1).padStart(2, "0")}
            </span>
            {topic}
          </li>
        ))}
      </ol>
      <Link
        href="/lecture"
        className="mt-4 inline-block text-[13px] text-accent-bright underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent"
      >
        See the full outline
      </Link>
    </Section>
  );
}

/* ─────────────────────────────────────────────────────────── */

function Teaching() {
  return (
    <Section label="Teaching approach">
      <dl className="space-y-4">
        {TEACHING.map((t) => (
          <div key={t.title}>
            <dt className="text-[14.5px] text-white">{t.title}</dt>
            <dd className="mt-0.5 text-[13.5px] leading-relaxed text-neutral-400">
              {t.text}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

/* ─────────────────────────────────────────────────────────── */

function Contact() {
  return (
    <Section label="Contact">
      <dl className="space-y-2 text-[14px]">
        <div className="flex gap-3">
          <dt className="w-20 shrink-0 text-neutral-500">Email</dt>
          <dd>
            <a
              href={`mailto:${EMAIL}`}
              className="text-neutral-300 underline decoration-accent/30 underline-offset-4 transition-colors hover:text-white hover:decoration-accent"
            >
              {EMAIL}
            </a>
          </dd>
        </div>
        <div className="flex gap-3">
          <dt className="w-20 shrink-0 text-neutral-500">LinkedIn</dt>
          <dd>
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noreferrer"
              className="text-neutral-300 underline decoration-accent/30 underline-offset-4 transition-colors hover:text-white hover:decoration-accent"
            >
              linkedin.com/in/kanel-soeng
            </a>
          </dd>
        </div>
      </dl>
    </Section>
  );
}

/* ─────────────────────────────────────────────────────────── */

function Footer() {
  return (
    <footer className="border-t border-white/10 pt-6 text-[12.5px] text-neutral-500">
      IDIC · Introduction to Information Technology
    </footer>
  );
}
