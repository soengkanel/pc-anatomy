"use client";

// LessonPack: end-of-chapter block with a bilingual glossary
// (clickable term cards open a big teaching modal). Quizzes and exams are
// not part of the lesson: teachers build and hand them out from the Exams
// page in the teacher portal.

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  Info,
  Languages,
  X as XIcon,
} from "lucide-react";
import { LESSONS, type Lesson, type Term } from "@/lib/lecture-data";
import { cn } from "@/lib/utils";

export function LessonPack({ lessonKey }: { lessonKey: keyof typeof LESSONS }) {
  const lesson = LESSONS[lessonKey];
  if (!lesson) return null;

  const termsId = `${String(lessonKey)}-terms`;

  return (
    <div className="space-y-6">
      <Glossary lesson={lesson} anchorId={termsId} />
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
 * Glossary — clickable English ↔ Khmer term cards
 * ────────────────────────────────────────────────────────────── */

function Glossary({ lesson, anchorId }: { lesson: Lesson; anchorId: string }) {
  const [activeTerm, setActiveTerm] = useState<Term | null>(null);
  // Collapsed by default -- students see a compact chapter footer with
  // a "Key Terms" pill and can expand it when the professor asks them to
  // review vocabulary. Reduces scroll length dramatically.
  const [open, setOpen] = useState(false);

  return (
    <>
      <motion.section
        id={anchorId}
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.6 }}
        className="scroll-mt-24 rounded-3xl border border-white/10 bg-white/[0.02] p-5 backdrop-blur-sm sm:p-6"
      >
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={`${anchorId}-content`}
          className={cn(
            "flex w-full items-center gap-3 text-left transition-colors",
            open ? "mb-4" : ""
          )}
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-2xl">
            🈶
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-xl font-bold text-white sm:text-2xl">
              Key Terms · ពាក្យសំខាន់
            </h3>
            <p className="text-[13px] text-neutral-400">
              {lesson.terms.length} terms · click to {open ? "collapse" : "expand"}
            </p>
          </div>
          <div className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] text-neutral-300 sm:flex">
            <Languages className="h-3.5 w-3.5" /> EN · KM
          </div>
          <ChevronDown
            className={cn(
              "h-5 w-5 shrink-0 text-neutral-400 transition-transform",
              open && "rotate-180"
            )}
          />
        </button>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id={`${anchorId}-content`}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {lesson.terms.map((t) => (
                  <button
                    key={t.en}
                    type="button"
                    onClick={() => setActiveTerm(t)}
                    className="group flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.025] p-3 text-left transition-all hover:-translate-y-[1px] hover:border-accent/50 hover:bg-white/[0.05]"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-accent/25 to-sky-500/15 text-xl">
                      {t.icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13.5px] font-semibold text-white">
                        {t.en}
                      </div>
                      <div
                        className="mt-0.5 truncate text-[13px] text-accent-bright"
                        lang="km"
                        style={{
                          fontFamily:
                            "var(--font-noto-khmer), 'Noto Sans Khmer', 'Khmer OS Battambang', sans-serif",
                        }}
                      >
                        {t.km}
                      </div>
                    </div>
                    <Info className="h-3.5 w-3.5 shrink-0 text-neutral-500 transition-colors group-hover:text-accent-bright" />
                  </button>
                ))}
              </div>

              <p className="mt-3 text-center text-[11px] text-neutral-500">
                💡 Hover for a hint · tap for full detail with picture
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>

      <TermModal term={activeTerm} onClose={() => setActiveTerm(null)} />
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────
 * TermModal — the big teaching card
 * ────────────────────────────────────────────────────────────── */

function TermModal({ term, onClose }: { term: Term | null; onClose: () => void }) {
  // Close on Escape
  useEffect(() => {
    if (!term) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [term, onClose]);

  // Lock body scroll while open
  useEffect(() => {
    if (!term) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [term]);

  return (
    <AnimatePresence>
      {term && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0e1a30] via-[#0b1428] to-[#0a0f1a] shadow-2xl"
          >
            {/* Ambient glow */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(600px 300px at 20% 20%, rgba(77,141,255,0.25), transparent 60%)," +
                  "radial-gradient(500px 250px at 90% 100%, rgba(125,211,252,0.18), transparent 60%)",
              }}
            />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-black/40 text-neutral-200 backdrop-blur transition-colors hover:bg-white/10"
            >
              <XIcon className="h-4 w-4" />
            </button>

            <div className="relative p-6 sm:p-8">
              {/* Big animated icon */}
              <motion.div
                initial={{ scale: 0.6, rotate: -8 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="mx-auto flex h-32 w-32 items-center justify-center rounded-3xl border border-white/10 bg-gradient-to-br from-accent/30 to-sky-500/15 shadow-[0_0_60px_rgba(77,141,255,0.35)]"
              >
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                  className="text-6xl"
                >
                  {term.icon}
                </motion.div>
              </motion.div>

              {/* Term names */}
              <div className="mt-6 text-center">
                <div className="text-[11px] uppercase tracking-[0.22em] text-accent-bright">
                  Key Term
                </div>
                <h2 className="mt-2 text-3xl font-bold leading-tight text-white sm:text-4xl">
                  {term.en}
                </h2>
                <div
                  className="mt-2 text-xl text-sky-300"
                  lang="km"
                  style={{
                    fontFamily:
                      "var(--font-noto-khmer), 'Noto Sans Khmer', sans-serif",
                  }}
                >
                  {term.km}
                </div>
              </div>

              {/* Detail card */}
              <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <div className="text-[11px] font-mono uppercase tracking-widest text-accent-bright">
                  Simple explanation
                </div>
                <p className="mt-2 text-[15px] leading-relaxed text-white">
                  {term.detail}
                </p>
              </div>

              {/* Teacher note */}
              <div className="mt-4 flex items-center justify-between text-[11.5px] text-neutral-400">
                <span>💡 Read this aloud in class</span>
                <span>Press ESC to close</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
