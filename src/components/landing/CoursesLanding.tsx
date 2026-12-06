// The home page: a course catalogue, laid out like a professor's faculty page.
// Each course is a catalogue entry — code, title, description, topics — linking
// into the course itself. Deliberately plain: no decorative gradients or emoji,
// so the course list carries the page. Matches /profile.
//
// A server component; the only interactive piece is ThemeToggle.

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ThemeToggle } from "@/components/lecture/ThemeToggle";

type CourseStatus = "available" | "coming-soon";

type Course = {
  id: string;
  code: string; // catalogue code, for the left gutter
  title: string;
  subtitle: string;
  description: string;
  topics: string[];
  href: string;
  status: CourseStatus;
};

const INSTRUCTOR = "Kanel Soeng";

const COURSES: Course[] = [
  {
    id: "it",
    code: "IT 101",
    title: "Introduction to IT",
    subtitle: "For students starting from zero",
    description:
      "Eight chapters that take you from what's inside a computer, through the internet, all the way to AI. Lots of pictures, plain English, no jargon.",
    topics: ["Hardware", "Software", "Networking", "Web", "Security", "AI"],
    href: "/lecture",
    status: "available",
  },
];

export function CoursesLanding() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <TopBar />

      <main className="mx-auto max-w-3xl px-5 pb-24 pt-24 sm:px-8">
        <Masthead />
        <CourseList />
        <Roadmap />
        <Footer />
      </main>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── */

// `short` keeps the bar from crowding at phone width.
const NAV = [
  { href: "/roadmap", label: "Career roadmap", short: "Careers" },
  { href: "/profile", label: "Instructor", short: "Instructor" },
];

function TopBar() {
  return (
    <div className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[#0a0d14]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <Link
          href="/"
          className="font-serif text-[15px] text-white transition-colors hover:text-accent-bright"
        >
          {INSTRUCTOR}
        </Link>

        <nav className="flex items-center gap-4 text-[13px] sm:gap-5">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-neutral-400 transition-colors hover:text-white"
            >
              <span className="hidden sm:inline">{item.label}</span>
              <span className="sm:hidden">{item.short}</span>
            </Link>
          ))}
          <Link
            href="/whiteboard"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden text-neutral-400 transition-colors hover:text-white sm:inline"
          >
            Whiteboard
          </Link>
          <ThemeToggle className="border-white/10 bg-transparent px-2 text-neutral-400" />
        </nav>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── */

function Masthead() {
  return (
    <header className="mb-4">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-neutral-500">
        Course catalogue
      </p>
      <h1 className="mt-3 font-serif text-4xl font-normal leading-tight tracking-tight text-white sm:text-5xl">
        {INSTRUCTOR}
      </h1>
      <p className="mt-2 text-[15px] text-neutral-300">
        Instructor, Information Technology
      </p>
      <p className="text-[14px] text-neutral-400">IDIC · Phnom Penh, Cambodia</p>

      <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-neutral-300">
        These are the courses I teach — each one written from first principles,
        in plain language, with examples drawn from Cambodian life. Choose a
        course below to begin.
      </p>
    </header>
  );
}

/* ─────────────────────────────────────────────────────────── */

function CourseList() {
  return (
    <section className="mt-10">
      <h2 className="sr-only">Courses</h2>
      <ul>
        {COURSES.map((course) => (
          <CourseRow key={course.id} course={course} />
        ))}
      </ul>
    </section>
  );
}

// One catalogue entry: code in the left gutter, course on the right.
function CourseRow({ course }: { course: Course }) {
  const isAvailable = course.status === "available";

  const body = (
    <div className="sm:grid sm:grid-cols-[96px_1fr] sm:gap-8">
      <div className="font-mono text-[12px] uppercase tracking-wider text-neutral-500 sm:pt-1.5">
        {course.code}
      </div>

      <div>
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3 className="font-serif text-xl text-white sm:text-2xl">
            {course.title}
          </h3>
          {!isAvailable && (
            <span className="font-mono text-[11px] uppercase tracking-wider text-neutral-500">
              In preparation
            </span>
          )}
        </div>

        <p className="mt-1 text-[13.5px] text-neutral-400">{course.subtitle}</p>

        <p className="mt-3 text-[14.5px] leading-relaxed text-neutral-300">
          {course.description}
        </p>

        <p className="mt-3 text-[13px] text-neutral-500">
          {course.topics.join(" · ")}
        </p>

        {isAvailable && (
          <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] text-accent-bright underline decoration-accent/30 underline-offset-4 transition-colors group-hover:decoration-accent">
            Enter course
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        )}
      </div>
    </div>
  );

  return (
    <li className="border-t border-white/10">
      {isAvailable ? (
        <Link href={course.href} className="group block py-8">
          {body}
        </Link>
      ) : (
        <div className="py-8 opacity-60">{body}</div>
      )}
    </li>
  );
}

/* ─────────────────────────────────────────────────────────── */

// Not a course — the "what job can this lead to?" page. Sits under the
// catalogue so students who finished a course know where to go next.
function Roadmap() {
  return (
    <section className="border-t border-white/10">
      <Link href="/roadmap" className="group block py-8">
        <div className="sm:grid sm:grid-cols-[96px_1fr] sm:gap-8">
          <div className="font-mono text-[12px] uppercase tracking-wider text-neutral-500 sm:pt-1.5">
            Also
          </div>
          <div>
            <h2 className="font-serif text-xl text-white sm:text-2xl">
              Career roadmap
            </h2>
            <p className="mt-3 text-[14.5px] leading-relaxed text-neutral-300">
              Studying IT and wondering which job it leads to? Six paths — what
              you learn, what you make, and where to learn it free.
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] text-accent-bright underline decoration-accent/30 underline-offset-4 transition-colors group-hover:decoration-accent">
              See the paths
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </Link>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────── */

function Footer() {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 text-[12.5px] text-neutral-500">
      <span>IDIC · Phnom Penh, Cambodia</span>
      <Link
        href="/profile"
        className="text-neutral-400 transition-colors hover:text-white"
      >
        About the instructor
      </Link>
    </footer>
  );
}
