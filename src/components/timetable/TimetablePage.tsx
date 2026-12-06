// The teaching timetable: three one-hour sessions a week, one per shift.
//
// Team 1 has finished, so Team 2 now has all three slots to itself and each
// of its classes meets every week. When Team 2 ends in turn, move
// CURRENT_TEAM on and add the team it replaces to FINISHED_TEAMS — the rest
// of the page follows from those two lines.

import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  CheckCheck,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";

/** The team being taught right now. */
const CURRENT_TEAM = 2;
/** Teams already taught, kept for the record. */
const FINISHED_TEAMS = [1];

// One weekly session. The shift decides the day and the colour.
type Slot = {
  shift: 1 | 2 | 3;
  day: string;
  short: string;
  time: string;
  part: string;
  tone: Tone;
};

type Tone = "sky" | "violet" | "emerald";

// Each shift gets its own colour so a glance at the week is enough. Written
// out in full because Tailwind only keeps classes it can see as literals.
const TONES: Record<
  Tone,
  {
    band: string;
    chip: string;
    chipText: string;
    ring: string;
    dot: string;
    soft: string;
    head: string;
  }
> = {
  sky: {
    band: "bg-sky-400",
    chip: "bg-sky-500/15 border-sky-400/40",
    chipText: "text-sky-200",
    ring: "ring-sky-400/40",
    dot: "bg-sky-400",
    soft: "bg-sky-500/[0.07]",
    head: "text-sky-300",
  },
  violet: {
    band: "bg-violet-400",
    chip: "bg-violet-500/15 border-violet-400/40",
    chipText: "text-violet-200",
    ring: "ring-violet-400/40",
    dot: "bg-violet-400",
    soft: "bg-violet-500/[0.07]",
    head: "text-violet-300",
  },
  emerald: {
    band: "bg-emerald-400",
    chip: "bg-emerald-500/15 border-emerald-400/40",
    chipText: "text-emerald-200",
    ring: "ring-emerald-400/40",
    dot: "bg-emerald-400",
    soft: "bg-emerald-500/[0.07]",
    head: "text-emerald-300",
  },
};

const SLOTS: Slot[] = [
  {
    shift: 1,
    day: "Wednesday",
    short: "Wed",
    time: "7:00 – 8:00 PM",
    part: "Evening",
    tone: "sky",
  },
  {
    shift: 2,
    day: "Thursday",
    short: "Thu",
    time: "7:00 – 8:00 PM",
    part: "Evening",
    tone: "violet",
  },
  {
    shift: 3,
    day: "Sunday",
    short: "Sun",
    time: "1:00 – 2:00 PM",
    part: "Afternoon",
    tone: "emerald",
  },
];

/** The class code for a team and shift, e.g. "T2-S1". */
const code = (team: number, shift: number) => `T${team}-S${shift}`;

// Every team the course has run, oldest first.
const TEAMS = [...FINISHED_TEAMS, CURRENT_TEAM]
  .sort((a, b) => a - b)
  .map((n) => ({ n, current: n === CURRENT_TEAM }));

// One row per class: every team crossed with every shift, so all six (and
// any future team's three) are in the same list.
const CLASSES = TEAMS.flatMap((team) =>
  SLOTS.map((slot) => ({ team, slot }))
);

export function TimetablePage() {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <div className="mx-auto w-full max-w-5xl px-5 pb-20 pt-10 sm:px-8">
        {/* Back to the lesson */}
        <Link
          href="/explore"
          className="mb-8 inline-flex items-center gap-1.5 text-[13px] text-muted transition-colors hover:text-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
          Back to the lesson
        </Link>

        {/* Title */}
        <header className="mb-8">
          <p className="mb-2 flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.18em] text-accent">
            <CalendarDays className="h-3.5 w-3.5" strokeWidth={2} />
            Teaching timetable
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[30px] font-semibold leading-tight tracking-tight sm:text-[38px]">
              Team {CURRENT_TEAM}, every week
            </h1>
            <span className="rounded-full bg-accent px-3 py-1 text-[11.5px] font-semibold text-white">
              Now teaching
            </span>
          </div>
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted">
            Three classes, one on each teaching day. Every team the course has
            run is below — Team {FINISHED_TEAMS.join(" and ")} has finished, so
            each Team {CURRENT_TEAM} class now has its shift to itself, every
            week.
          </p>
        </header>

        {/* ── One row per class ──────────────────────────────────────── */}
        <div className="overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-surface-2">
                {["Class", "Team", "Shift", "Day", "Time", "Status"].map((h) => (
                  <th
                    key={h}
                    className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-2"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CLASSES.map(({ team, slot }) => {
                const tone = TONES[slot.tone];
                return (
                  <tr
                    key={code(team.n, slot.shift)}
                    className={cn(
                      "border-b border-line last:border-b-0",
                      // Only the team that is running gets its shift colour;
                      // finished ones stay quiet so the live rows stand out.
                      team.current ? tone.soft : "bg-surface/40"
                    )}
                  >
                    {/* The class code, with the shift's colour as a band */}
                    <td className="relative px-5 py-4">
                      <span
                        className={cn(
                          "absolute inset-y-0 left-0 w-1",
                          team.current ? tone.band : "bg-line-strong"
                        )}
                      />
                      <span
                        className={cn(
                          "font-mono text-[15px] font-semibold",
                          team.current ? "text-foreground" : "text-muted-2"
                        )}
                      >
                        {code(team.n, slot.shift)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={cn(
                          "text-[13.5px]",
                          team.current ? "text-foreground" : "text-muted-2"
                        )}
                      >
                        Team {team.n}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={cn(
                          "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[12.5px] font-semibold",
                          team.current
                            ? cn(tone.chip, tone.chipText)
                            : "border-line bg-surface text-muted-2"
                        )}
                      >
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            team.current ? tone.dot : "bg-line-strong"
                          )}
                        />
                        Shift {slot.shift}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={cn(
                          "block text-[14px] font-medium",
                          team.current ? "text-foreground" : "text-muted-2"
                        )}
                      >
                        {slot.day}
                      </span>
                      <span className="text-[11.5px] text-muted-2">{slot.part}</span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={cn(
                          "flex items-center gap-1.5 text-[14px]",
                          team.current ? "text-foreground" : "text-muted-2"
                        )}
                      >
                        <Clock className="h-3.5 w-3.5 text-muted-2" strokeWidth={2} />
                        {slot.time}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      {team.current ? (
                        <span className="inline-flex items-center rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-white">
                          now teaching
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] text-muted-2">
                          <CheckCheck className="h-3.5 w-3.5" strokeWidth={2} />
                          finished
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* What the codes mean */}
        <p className="mt-10 rounded-2xl border border-line bg-surface p-4 text-[13px] leading-relaxed text-muted">
          <span className="font-semibold text-foreground">Reading the codes:</span>{" "}
          <span className="font-mono text-foreground">T</span> is the team and{" "}
          <span className="font-mono text-foreground">S</span> is the shift, so{" "}
          <span className="font-mono text-foreground">T2-S3</span> is Team 2,
          Shift 3 — the Sunday afternoon hour.
        </p>
      </div>
    </div>
  );
}
