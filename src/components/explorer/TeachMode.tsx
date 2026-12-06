"use client";

// This file is a client component (runs in the browser).
//
// The lecture itself: the top bar and the slide column that make up the
// teaching page. Each component is one topic, and a topic runs:
//
//   1. The big idea      — the single sentence students must leave with
//   2. How it works      — the working principle, one step per slide, with
//                          an animated drawing of the mechanism (visuals/)
//   3. What it does      — the jobs it performs inside a computer
//   4. What goes wrong   — the failures worth recognising
//   5. Ask the class     — a question, with the answer hidden until clicked
//
// The professor drives it from the keyboard (Space / → / ←) so they can talk
// to the room instead of hunting for buttons. Reaching the end of one topic
// rolls straight into the next, so all 16 are one continuous lecture, and
// the quick-nav menu in the bar jumps straight to any of them.

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import {
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  GitCompareArrows,
  GraduationCap,
  Lightbulb,
  MessagesSquare,
  RotateCw,
  Route,
  TriangleAlert,
} from "lucide-react";
import { COMPONENTS, getComponent } from "@/lib/components";
import { getTeachTopic, type TeachTopic } from "@/lib/teach-data";
import { useExplorer } from "@/lib/store";
import { TeachVisual } from "./visuals";
import { stageState } from "./visuals/kit";
import { LaserToggle } from "@/components/lecture/LaserPointer";
import { cn } from "@/lib/utils";

// One screen of the lecture.
type Slide =
  | { kind: "idea" }
  | { kind: "step"; index: number }
  | { kind: "jobs" }
  | { kind: "problems" }
  | { kind: "ask" };

// Build the slide list for a topic. Kept outside the component so the
// shape of a lecture is obvious at a glance.
function slidesFor(topic: TeachTopic): Slide[] {
  return [
    { kind: "idea" },
    ...topic.steps.map((_, index) => ({ kind: "step" as const, index })),
    { kind: "jobs" },
    { kind: "problems" },
    { kind: "ask" },
  ];
}

// Only components that have lecture content can be taught, so the lecture
// walks this list rather than the full component list.
const TEACHABLE = COMPONENTS.filter((c) => getTeachTopic(c.id));

const isTopicId = (id: string) => TEACHABLE.some((c) => c.id === id);

/**
 * The lesson's address lives in the URL hash, so any topic can be linked,
 * bookmarked, or typed straight into the address bar:
 *
 *   /explore#cpu        the CPU topic, from its first slide
 *   /explore#cpu-3      the CPU topic, open at slide 3
 *
 * Topic ids contain dashes of their own ("pc-case", "m2-ssd"), so the slide
 * number is only split off when what follows the last dash is a number and
 * what precedes it is a topic we actually have.
 */
function readHash(): { id: string; slide: number } | null {
  if (typeof window === "undefined") return null;
  const raw = decodeURIComponent(window.location.hash.replace(/^#/, "")).trim();
  if (!raw) return null;
  if (isTopicId(raw)) return { id: raw, slide: 0 };

  const cut = raw.lastIndexOf("-");
  if (cut > 0) {
    const id = raw.slice(0, cut);
    const n = raw.slice(cut + 1);
    if (/^\d+$/.test(n) && isTopicId(id)) {
      return { id, slide: Math.max(0, Number(n) - 1) };
    }
  }
  return null;
}

function hashFor(id: string, slide: number) {
  return slide === 0 ? `#${id}` : `#${id}-${slide + 1}`;
}

/**
 * The state behind a teaching session: which topic, which slide, and the
 * moves the bar and the panel both need. Lives here so the top bar and the
 * slide panel stay in step without the page juggling the details.
 */
export function useTeachSession() {
  const selectedId = useExplorer((s) => s.selectedId);
  const select = useExplorer((s) => s.select);
  // Always starts at zero: the server has no hash to read, so reading one
  // during the first render would not match what it sent. The link is
  // applied just after mount instead, by the effect below.
  const [slide, setSlide] = useState(0);

  // Fall back to the first teachable component if the selected one has no
  // lecture written for it yet.
  const topic = getTeachTopic(selectedId) ?? getTeachTopic(TEACHABLE[0].id)!;
  const component = getComponent(selectedId) ?? TEACHABLE[0];
  const slides = useMemo(() => slidesFor(topic), [topic]);

  // Where this topic sits in the teaching order.
  const componentIndex = Math.max(
    0,
    TEACHABLE.findIndex((c) => c.id === component.id)
  );

  // Clamp the slide whenever the topic (and so the slide count) changes.
  const current = Math.min(slide, slides.length - 1);

  // Guards the first hash write (see the effect below it).
  const firstHashWrite = useRef(true);

  // Open on whatever the link asked for, then follow the address bar and the
  // back button.
  useEffect(() => {
    const open = (entry: { id: string; slide: number } | null) => {
      if (!entry) return;
      select(entry.id);
      setSlide(entry.slide);
    };
    open(readHash());
    const onHash = () => open(readHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
    // Runs once: later hash writes come from the effect below, which uses
    // replaceState and so never fires hashchange back at us.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the address bar pointing at the slide on screen, so the link in it
  // is always the one worth sharing. Replacing rather than pushing keeps a
  // lesson's 128 slides out of the back button.
  useEffect(() => {
    // On arrival the effect above has asked for the linked topic, but that
    // state has not landed yet — writing now would overwrite the very link
    // being opened, and the next read would then find our own clobbered
    // hash. So the first pass stands aside whenever there is a link to
    // honour; a bare /explore still gets its address written straight away.
    if (firstHashWrite.current) {
      firstHashWrite.current = false;
      if (readHash()) return;
    }
    const next = hashFor(component.id, current);
    if (window.location.hash !== next) {
      window.history.replaceState(null, "", next);
    }
  }, [component.id, current]);

  // Move to another topic, landing on its first or last slide depending on
  // which way we arrived.
  const goToComponent = useCallback(
    (index: number, land: "first" | "last") => {
      const next = TEACHABLE[index];
      if (!next) return;
      const nextTopic = getTeachTopic(next.id)!;
      select(next.id);
      setSlide(land === "first" ? 0 : slidesFor(nextTopic).length - 1);
    },
    [select]
  );

  // Next slide; past the last one, roll into the following topic.
  const next = useCallback(() => {
    if (current < slides.length - 1) {
      setSlide(current + 1);
      return;
    }
    goToComponent(componentIndex + 1, "first");
  }, [current, slides.length, componentIndex, goToComponent]);

  // Previous slide; before the first one, roll back into the previous topic.
  const prev = useCallback(() => {
    if (current > 0) {
      setSlide(current - 1);
      return;
    }
    goToComponent(componentIndex - 1, "last");
  }, [current, componentIndex, goToComponent]);

  // Jump straight to a topic by id (used by the quick-nav menu).
  const goToId = useCallback(
    (id: string) => {
      const index = TEACHABLE.findIndex((c) => c.id === id);
      if (index >= 0) goToComponent(index, "first");
    },
    [goToComponent]
  );

  return {
    component,
    topic,
    slides,
    slide: current,
    setSlide,
    next,
    prev,
    goToId,
    topics: TEACHABLE,
    componentIndex,
    componentTotal: TEACHABLE.length,
    atStart: current === 0 && componentIndex === 0,
    atEnd: current === slides.length - 1 && componentIndex === TEACHABLE.length - 1,
    nextComponent: () => goToComponent(componentIndex + 1, "first"),
    prevComponent: () => goToComponent(componentIndex - 1, "first"),
  };
}

export type TeachSession = ReturnType<typeof useTeachSession>;

/**
 * Quick navigation: the current topic's name in the top bar, opening a list
 * of all sixteen. This is the only way to jump topics out of order now that
 * the browsing sidebar is gone, so it is the bar's main control.
 */
function TopicMenu({
  session,
  open,
  onOpenChange,
}: {
  session: TeachSession;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { component, componentIndex, componentTotal, topics, goToId } = session;

  return (
    <div className="relative min-w-0 flex-1">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => onOpenChange(!open)}
        className="flex w-full min-w-0 items-center gap-2 rounded-xl px-2 py-1.5 text-left transition-colors hover:bg-surface-2"
      >
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-[15px] font-semibold leading-tight tracking-tight text-foreground">
            {component.name}
          </span>
          <span className="truncate text-[11px] leading-tight text-muted-2">
            Topic {componentIndex + 1} of {componentTotal}
          </span>
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-muted-2 transition-transform",
            open && "rotate-180"
          )}
          strokeWidth={2}
        />
      </button>

      <AnimatePresence>
        {open && (
          <>
            {/* Click anywhere else to dismiss. */}
            <div
              className="fixed inset-0 z-40"
              onClick={() => onOpenChange(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              role="menu"
              className="thin-scroll absolute left-0 top-[calc(100%+10px)] z-50 max-h-[70vh] w-[320px] max-w-[calc(100vw-24px)] overflow-y-auto rounded-2xl border border-line bg-surface p-1.5 shadow-[0_24px_70px_rgba(2,6,16,0.6)]"
            >
              {topics.map((t, i) => {
                const active = t.id === component.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      goToId(t.id);
                      onOpenChange(false);
                    }}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
                      active ? "bg-accent-soft" : "hover:bg-surface-2"
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 shrink-0 font-mono text-[11.5px]",
                        active ? "text-accent" : "text-muted-2"
                      )}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span
                        className={cn(
                          "truncate text-[13.5px] font-medium leading-tight",
                          active ? "text-accent" : "text-foreground"
                        )}
                      >
                        {t.name}
                      </span>
                      <span className="truncate text-[11.5px] leading-tight text-muted-2">
                        {t.tagline}
                      </span>
                    </span>
                  </button>
                );
              })}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

/** The lecture's top bar: quick navigation, topic skip, and the comparisons. */
export function TeachBar({
  session,
  menuOpen,
  onMenuOpenChange,
  onOpenDifferences,
}: {
  session: TeachSession;
  menuOpen: boolean;
  onMenuOpenChange: (open: boolean) => void;
  onOpenDifferences: () => void;
}) {
  const { componentIndex, componentTotal, slide, slides } = session;

  return (
    <header className="relative z-40 flex h-16 shrink-0 items-center gap-2 border-b border-line bg-surface/80 px-3 backdrop-blur-xl sm:gap-3 sm:px-3.5">
      {/* Mode marker, so it reads as a lesson from the back of the room. */}
      <span className="flex h-9 shrink-0 items-center gap-2 rounded-xl border border-accent/40 bg-accent-soft px-3 text-[12.5px] font-semibold text-accent">
        <GraduationCap className="h-4 w-4" strokeWidth={1.9} />
        <span className="hidden md:inline">Lesson</span>
      </span>

      {/* Quick navigation across all sixteen topics. */}
      <TopicMenu session={session} open={menuOpen} onOpenChange={onMenuOpenChange} />

      {/* Where we are inside the current topic. */}
      <span className="hidden shrink-0 rounded-full border border-line bg-surface-2 px-3 py-1.5 text-[11.5px] text-muted sm:inline-flex">
        Slide {slide + 1} of {slides.length}
      </span>

      {/* Skip a whole topic at a time. */}
      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          aria-label="Previous topic"
          onClick={session.prevComponent}
          disabled={componentIndex === 0}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface-2 text-foreground transition-colors hover:border-accent/40 hover:text-accent disabled:opacity-35 disabled:hover:border-line disabled:hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={1.9} />
        </button>
        <button
          type="button"
          aria-label="Next topic"
          onClick={session.nextComponent}
          disabled={componentIndex === componentTotal - 1}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface-2 text-foreground transition-colors hover:border-accent/40 hover:text-accent disabled:opacity-35 disabled:hover:border-line disabled:hover:text-foreground"
        >
          <ChevronRight className="h-4 w-4" strokeWidth={1.9} />
        </button>
      </div>

      {/* The side-by-side comparisons, for the "students always mix these
          two up" moment. */}
      <button
        type="button"
        onClick={onOpenDifferences}
        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-line bg-surface-2 px-3 text-[12.5px] font-medium text-foreground transition-colors hover:border-accent/40 hover:text-accent"
      >
        <GitCompareArrows className="h-3.5 w-3.5" strokeWidth={1.9} />
        <span className="hidden lg:inline">Compare</span>
      </button>

      {/* The teaching laser, for pointing at the model mid-sentence. */}
      <LaserToggle className="shrink-0" />

      {/* Which class is sitting in front of you, and when the next one is. */}
      <Link
        href="/timetable"
        title="Teaching timetable"
        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-line bg-surface-2 px-3 text-[12.5px] font-medium text-foreground transition-colors hover:border-accent/40 hover:text-accent"
      >
        <CalendarDays className="h-3.5 w-3.5" strokeWidth={1.9} />
        <span className="hidden lg:inline">Timetable</span>
      </Link>
    </header>
  );
}

// Splits the lecture text on its ==highlight== markers. A capturing group
// means the odd entries of the split are exactly the marked phrases.
const HIGHLIGHT = /==(.+?)==/g;

/**
 * Renders lecture text, painting every ==marked== phrase with a yellow
 * highlighter so a class can see which words carry the point, even from the
 * back of a room. Dark text on the yellow keeps the contrast high, and
 * `box-decoration` keeps the highlight intact when a phrase wraps lines.
 */
function Marked({ text }: { text: string }) {
  const parts = text.split(HIGHLIGHT);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark
            key={i}
            // The negative margin pulls back most of the padding, so a
            // highlight does not push the comma after it off into space.
            className="-mx-0.5 box-decoration-clone rounded bg-yellow-300/90 px-1 py-0.5 font-semibold text-neutral-900"
          >
            {part}
          </mark>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      )}
    </>
  );
}

/**
 * A one-line map of the stages, naming them all so the class can see the
 * shape of the whole principle. The animated scene above it carries the
 * mechanism; this is just the index.
 */
function StepStrip({
  steps,
  active,
  cycle,
}: {
  steps: TeachTopic["steps"];
  active: number;
  cycle?: boolean;
}) {
  return (
    <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-2 border-t border-line pt-3">
      {steps.map((step, i) => {
        const state = stageState(i, active);
        return (
          <li key={step.label} className="flex items-center gap-1.5">
            <span
              className={cn(
                "flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px]",
                state === "current"
                  ? "bg-accent text-white"
                  : state === "done"
                    ? "bg-accent-soft text-accent"
                    : "bg-surface-2 text-muted-2"
              )}
            >
              {i + 1}
            </span>
            <span
              className={cn(
                "text-[12px] leading-none",
                state === "current"
                  ? "font-semibold text-foreground"
                  : state === "done"
                    ? "text-muted"
                    : "text-muted-2"
              )}
            >
              {step.label}
            </span>
            {i < steps.length - 1 && (
              <span className="text-[11px] text-muted-2">→</span>
            )}
          </li>
        );
      })}
      {cycle && (
        <li className="flex items-center gap-1.5 text-muted-2">
          <RotateCw className="h-3.5 w-3.5" strokeWidth={2} />
          <span className="text-[12px] leading-none">repeats</span>
        </li>
      )}
    </ol>
  );
}

// Small uppercase label above each slide saying which part of the lesson
// the class is looking at.
function Eyebrow({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <p className="flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.18em] text-accent">
      {icon}
      {children}
    </p>
  );
}

// A row in the "what it does" / "what goes wrong" lists, sized to be read
// from the back of a room rather than scanned on a laptop.
function PointRow({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-start gap-3 rounded-xl border border-line bg-surface-2/50 px-4 py-3">
      {icon}
      <span className="text-[16px] leading-relaxed text-foreground/90 lg:text-[17px]">
        {children}
      </span>
    </li>
  );
}

// How wide the slide panel may be dragged, and where it starts. The lower
// bound keeps the panel readable; the upper one always leaves room for the
// model beside it.
const PANEL_MIN = 340;
const PANEL_DEFAULT = 460;
const PANEL_STORE_KEY = "idic-teach-panel-width";
// The 3D model never gets squeezed below this.
const MODEL_MIN = 360;

function clampPanel(px: number) {
  const max = Math.max(PANEL_MIN, window.innerWidth - MODEL_MIN);
  return Math.round(Math.min(max, Math.max(PANEL_MIN, px)));
}

/**
 * The drag handle on the slide panel's inner edge. Pull it left to give the
 * lesson more room, right to give the model more.
 *
 * The width lives in a CSS custom property rather than React state: dragging
 * then costs no re-render, and because the class that reads it is `lg:` only,
 * a phone keeps the stacked layout whatever width was last chosen on a desk.
 */
function PanelResizer({
  panelRef,
}: {
  panelRef: React.RefObject<HTMLElement | null>;
}) {
  const dragging = useRef(false);

  const apply = useCallback(
    (px: number, remember: boolean) => {
      const el = panelRef.current;
      if (!el) return;
      const width = clampPanel(px);
      el.style.setProperty("--teach-panel-w", `${width}px`);
      if (remember) {
        try {
          window.localStorage.setItem(PANEL_STORE_KEY, String(width));
        } catch {
          // A browser with storage switched off just forgets the width.
        }
      }
    },
    [panelRef]
  );

  // Restore the width chosen last time. Done after mount, so the server and
  // the first client render agree on the default.
  useEffect(() => {
    try {
      const saved = Number(window.localStorage.getItem(PANEL_STORE_KEY));
      if (saved) apply(saved, false);
    } catch {
      // Ignore: the default width is fine.
    }
  }, [apply]);

  // Keep the panel inside its bounds when the window itself changes size.
  useEffect(() => {
    const onResize = () => {
      const el = panelRef.current;
      if (!el) return;
      const current = parseInt(el.style.getPropertyValue("--teach-panel-w"), 10);
      if (current) apply(current, false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [apply, panelRef]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    // Stop the drag from selecting the slide text as it passes over it.
    document.body.style.userSelect = "none";
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    // The panel is flush with the right edge, so its width is whatever is
    // left between the pointer and that edge.
    apply(window.innerWidth - e.clientX, false);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    dragging.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
    document.body.style.userSelect = "";
    apply(window.innerWidth - e.clientX, true);
  };

  // Arrow keys move it too, for anyone not using a mouse.
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const el = panelRef.current;
    if (!el) return;
    const current =
      parseInt(el.style.getPropertyValue("--teach-panel-w"), 10) || PANEL_DEFAULT;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      apply(current + 24, true);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      apply(current - 24, true);
    } else if (e.key === "Home") {
      e.preventDefault();
      apply(PANEL_DEFAULT, true);
    }
  };

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize the lesson panel"
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={onKeyDown}
      onDoubleClick={() => apply(PANEL_DEFAULT, true)}
      title="Drag to resize · double-click to reset"
      className="group absolute inset-y-0 -left-1.5 z-20 hidden w-3 cursor-col-resize touch-none items-center justify-center outline-none lg:flex"
    >
      {/* A thin grip that shows itself on hover or focus. */}
      <span className="h-10 w-1 rounded-full bg-line-strong opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 group-active:bg-accent group-active:opacity-100" />
    </div>
  );
}

/** The large-type slide column. */
export function TeachPanel({ session }: { session: TeachSession }) {
  const { component, topic, slides, slide, setSlide, next, prev, atStart, atEnd } =
    session;
  const active = slides[slide];
  // Identity of the slide on screen, so a new slide always starts with the
  // class question's answer hidden again without needing an effect to reset it.
  const slideKey = `${component.id}-${slide}`;
  const [revealedKey, setRevealedKey] = useState<string | null>(null);
  const revealed = revealedKey === slideKey;
  // The element the drag handle resizes.
  const panelRef = useRef<HTMLElement | null>(null);

  // Keyboard driving: Space and the arrow keys move the lesson along, so the
  // professor can present without looking at the screen's controls.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      // Never hijack typing in a field.
      if (
        t &&
        (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)
      ) {
        return;
      }
      if (e.key === " " || e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        prev();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  return (
    <aside
      ref={panelRef}
      className="relative flex min-h-0 w-full flex-col border-t border-line bg-surface lg:w-[var(--teach-panel-w,460px)] lg:shrink-0 lg:border-l lg:border-t-0"
    >
      <PanelResizer panelRef={panelRef} />
      {/* The slide itself. Each one fades in so the change is visible from
          the back of a room without being distracting. */}
      <div className="thin-scroll min-h-0 flex-1 overflow-y-auto px-6 py-7 lg:px-8 lg:py-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={slideKey}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className={cn("space-y-6", active.kind === "step" && "space-y-4")}
          >
            {active.kind === "idea" && (
              <>
                <Eyebrow icon={<Lightbulb className="h-3.5 w-3.5" strokeWidth={2} />}>
                  The big idea
                </Eyebrow>
                <p className="text-[25px] font-semibold leading-[1.3] tracking-tight text-foreground lg:text-[30px]">
                  <Marked text={topic.bigIdea} />
                </p>
                <div className="rounded-2xl border border-line bg-surface-2/60 p-5">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-2">
                    Think of it like
                  </p>
                  <p className="text-[16px] leading-relaxed text-foreground/85 lg:text-[17px]">
                    <Marked text={topic.analogy} />
                  </p>
                </div>
              </>
            )}

            {active.kind === "step" && (
              <>
                <Eyebrow icon={<Route className="h-3.5 w-3.5" strokeWidth={2} />}>
                  How it works · step {active.index + 1} of {topic.steps.length}
                </Eyebrow>
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-[26px] font-medium leading-none text-accent lg:text-[30px]">
                    {active.index + 1}
                  </span>
                  <h2 className="text-[25px] font-semibold leading-tight tracking-tight text-foreground lg:text-[29px]">
                    {topic.steps[active.index].label}
                  </h2>
                </div>
                <p className="text-[16px] leading-relaxed text-foreground/85 lg:text-[17.5px]">
                  <Marked text={topic.steps[active.index].body} />
                </p>

                {/* The mechanism itself, animated, with this step's stage
                    lit up inside it. */}
                <TeachVisual id={component.id} step={active.index} />

                {/* All the stage names, so the shape of the whole principle
                    stays visible while one step is being explained. */}
                <StepStrip
                  steps={topic.steps}
                  active={active.index}
                  cycle={topic.cycle}
                />
              </>
            )}

            {active.kind === "jobs" && (
              <>
                <Eyebrow
                  icon={<CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} />}
                >
                  What it does
                </Eyebrow>
                <h2 className="text-[25px] font-semibold leading-tight tracking-tight text-foreground lg:text-[29px]">
                  Its main jobs
                </h2>
                <ul className="space-y-2.5">
                  {component.functions.map((fn) => (
                    <PointRow
                      key={fn}
                      icon={
                        <CheckCircle2
                          className="mt-1 h-4 w-4 shrink-0 text-accent"
                          strokeWidth={1.8}
                        />
                      }
                    >
                      {fn}
                    </PointRow>
                  ))}
                </ul>
              </>
            )}

            {active.kind === "problems" && (
              <>
                <Eyebrow
                  icon={<TriangleAlert className="h-3.5 w-3.5" strokeWidth={2} />}
                >
                  What goes wrong
                </Eyebrow>
                <h2 className="text-[25px] font-semibold leading-tight tracking-tight text-foreground lg:text-[29px]">
                  Recognise these failures
                </h2>
                <ul className="space-y-2.5">
                  {component.issues.map((issue) => (
                    <PointRow
                      key={issue}
                      icon={
                        <TriangleAlert
                          className="mt-1 h-4 w-4 shrink-0 text-amber-400/90"
                          strokeWidth={1.8}
                        />
                      }
                    >
                      {issue}
                    </PointRow>
                  ))}
                </ul>
              </>
            )}

            {active.kind === "ask" && (
              <>
                <Eyebrow
                  icon={<MessagesSquare className="h-3.5 w-3.5" strokeWidth={2} />}
                >
                  Ask the class
                </Eyebrow>
                <p className="text-[24px] font-semibold leading-[1.35] tracking-tight text-foreground lg:text-[28px]">
                  {topic.ask.question}
                </p>

                {revealed ? (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="rounded-2xl border border-accent/25 bg-accent-soft p-5"
                  >
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
                      Answer
                    </p>
                    <p className="text-[16px] leading-relaxed text-foreground/90 lg:text-[18px]">
                      <Marked text={topic.ask.answer} />
                    </p>
                  </motion.div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setRevealedKey(slideKey)}
                    className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface-2 px-4 py-3 text-[14px] font-medium text-foreground transition-colors hover:border-accent/40 hover:text-accent"
                  >
                    <Eye className="h-4 w-4" strokeWidth={1.9} />
                    Show the answer
                  </button>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Progress dots — also a way to jump straight to a slide. */}
      <div className="flex shrink-0 flex-wrap items-center justify-center gap-2 border-t border-line px-6 py-3.5">
        {slides.map((s, i) => (
          <button
            key={`${s.kind}-${i}`}
            type="button"
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === slide}
            onClick={() => setSlide(i)}
            className={cn(
              "h-2 rounded-full transition-all",
              i === slide ? "w-6 bg-accent" : "w-2 bg-line-strong hover:bg-muted-2"
            )}
          />
        ))}
      </div>

      {/* Big touch targets for presenting from a phone or a lectern tablet. */}
      <div className="flex shrink-0 items-center gap-3 border-t border-line p-3">
        <button
          type="button"
          onClick={prev}
          disabled={atStart}
          className="flex h-12 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface-2 px-5 text-[13.5px] font-medium text-foreground transition-colors hover:border-accent/40 hover:text-accent disabled:opacity-35"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={1.9} />
          Back
        </button>
        <button
          type="button"
          onClick={next}
          disabled={atEnd}
          className="flex h-12 flex-1 items-center justify-center gap-1.5 rounded-xl bg-accent text-[13.5px] font-semibold text-white transition-colors hover:bg-accent-bright disabled:opacity-35"
        >
          Next
          <ChevronRight className="h-4 w-4" strokeWidth={1.9} />
        </button>
      </div>

      {/* Quiet reminder of the keys, for the professor only. */}
      <p className="hidden shrink-0 border-t border-line px-4 py-2 text-center text-[11px] text-muted-2 lg:block">
        Space or → next · ← back · L laser
      </p>
    </aside>
  );
}
