"use client";

// Shared drawing kit for the lecture's "how it works" animations.
//
// Every topic gets its own hand-drawn scene (see the files beside this one),
// but they all speak the same visual language: a stage is a box, a signal is
// a dot moving along a wire, and the stage currently being explained is lit
// while the ones already covered stay warm and the rest sit faint.
//
// Colours come from Tailwind classes rather than hex, so the scenes follow
// the app's light and dark themes without a second palette.

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/** The scene canvas. Scenes are drawn against this fixed grid. */
export const W = 400;
export const H = 216;

/** Where a stage sits relative to the step being explained. */
export type StageState = "done" | "current" | "todo";

export function stageState(index: number, active: number): StageState {
  if (index < active) return "done";
  if (index === active) return "current";
  return "todo";
}

/** True when the viewer asked for less motion; scenes then hold still. */
export function useStill() {
  return useReducedMotion() ?? false;
}

/** Outer frame: a bordered panel holding one scene. */
export function Scene({
  children,
  caption,
  h = H,
}: {
  children: React.ReactNode;
  /** One line under the drawing saying what to look at. */
  caption?: string;
  /** A taller canvas, for a scene that draws a whole datapath. */
  h?: number;
}) {
  return (
    <figure className="rounded-2xl border border-line bg-surface-2/40 p-2.5">
      <svg
        viewBox={`0 0 ${W} ${h}`}
        className="h-auto w-full overflow-visible"
        aria-hidden="true"
      >
        {children}
      </svg>
      {caption && (
        <figcaption className="px-1 pt-1.5 text-[11px] leading-snug text-muted-2">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

// Stroke / fill sets for each stage state, so every scene lights up the same way.
const STROKE: Record<StageState, string> = {
  done: "stroke-accent/55",
  current: "stroke-accent",
  todo: "stroke-line-strong",
};
const FILL: Record<StageState, string> = {
  done: "fill-accent/10",
  current: "fill-accent/20",
  todo: "fill-surface",
};
const TEXT: Record<StageState, string> = {
  done: "fill-muted",
  current: "fill-foreground",
  todo: "fill-muted-2",
};

/** A labelled stage box. */
export function Box({
  x,
  y,
  w,
  h,
  label,
  sub,
  state = "todo",
  rx = 8,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
  sub?: string;
  state?: StageState;
  rx?: number;
}) {
  const still = useStill();
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={rx}
        className={cn(FILL[state], STROKE[state])}
        strokeWidth={1.4}
      />
      {/* A soft halo breathing around the stage being explained. */}
      {state === "current" && !still && (
        <motion.rect
          x={x}
          y={y}
          width={w}
          height={h}
          rx={rx}
          className="fill-none stroke-accent"
          strokeWidth={1.4}
          animate={{ opacity: [0.65, 0], scale: [1, 1.06] }}
          style={{ transformOrigin: `${x + w / 2}px ${y + h / 2}px` }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
        />
      )}
      {label && (
        <text
          x={x + w / 2}
          y={y + (sub ? h / 2 - 2 : h / 2 + 4)}
          textAnchor="middle"
          className={cn(
            TEXT[state],
            "text-[11px]",
            state === "current" && "font-semibold"
          )}
        >
          {label}
        </text>
      )}
      {sub && (
        <text
          x={x + w / 2}
          y={y + h / 2 + 12}
          textAnchor="middle"
          className="fill-muted-2 text-[9px]"
        >
          {sub}
        </text>
      )}
    </g>
  );
}

/** A plain line between two points. */
export function Wire({
  from,
  to,
  state = "todo",
  dashed,
}: {
  from: [number, number];
  to: [number, number];
  state?: StageState;
  dashed?: boolean;
}) {
  return (
    <line
      x1={from[0]}
      y1={from[1]}
      x2={to[0]}
      y2={to[1]}
      className={STROKE[state]}
      strokeWidth={1.4}
      strokeDasharray={dashed ? "3 4" : undefined}
    />
  );
}

/** A small arrowhead, pointing right, left, up or down. */
export function Arrow({
  x,
  y,
  dir = "right",
  state = "todo",
}: {
  x: number;
  y: number;
  dir?: "right" | "left" | "up" | "down";
  state?: StageState;
}) {
  const rotate = { right: 0, down: 90, left: 180, up: 270 }[dir];
  return (
    <path
      d="M -4 -4 L 4 0 L -4 4 Z"
      transform={`translate(${x} ${y}) rotate(${rotate})`}
      className={cn(
        state === "todo" ? "fill-line-strong" : "fill-accent",
        state === "done" && "opacity-60"
      )}
    />
  );
}

/**
 * The signal itself: a dot that travels through the given points, over and
 * over, while its stage is the one being explained.
 */
export function Pulse({
  path,
  active,
  duration = 1.4,
  delay = 0,
  r = 4,
  className = "fill-accent",
}: {
  /** Two or more points the dot moves through, in order. */
  path: [number, number][];
  active: boolean;
  duration?: number;
  delay?: number;
  r?: number;
  className?: string;
}) {
  const still = useStill();
  if (!active || still || path.length < 2) return null;
  return (
    <motion.circle
      r={r}
      className={className}
      initial={false}
      animate={{
        cx: path.map((p) => p[0]),
        cy: path.map((p) => p[1]),
        opacity: [0, 1, ...path.slice(2).map(() => 1), 0],
      }}
      transition={{ duration, delay, repeat: Infinity, ease: "linear" }}
      style={{ filter: "drop-shadow(0 0 5px rgba(77,141,255,0.9))" }}
    />
  );
}

/** A caption or tag drawn inside the scene. */
export function Tag({
  x,
  y,
  children,
  anchor = "middle",
  tone = "muted",
}: {
  x: number;
  y: number;
  children: React.ReactNode;
  anchor?: "start" | "middle" | "end";
  tone?: "muted" | "accent" | "foreground" | "warn";
}) {
  const fill = {
    muted: "fill-muted-2",
    accent: "fill-accent",
    foreground: "fill-foreground",
    warn: "fill-amber-400",
  }[tone];
  return (
    <text x={x} y={y} textAnchor={anchor} className={cn(fill, "text-[9.5px]")}>
      {children}
    </text>
  );
}

/** Spins its children forever — fans, platters, anything that turns. */
export function Spin({
  cx,
  cy,
  duration = 2,
  active = true,
  children,
}: {
  cx: number;
  cy: number;
  duration?: number;
  active?: boolean;
  children: React.ReactNode;
}) {
  const still = useStill();
  if (still || !active) return <g>{children}</g>;
  return (
    <motion.g
      animate={{ rotate: 360 }}
      transition={{ duration, repeat: Infinity, ease: "linear" }}
      style={{ transformOrigin: `${cx}px ${cy}px` }}
    >
      {children}
    </motion.g>
  );
}

/** Fades its children in and out — heat, glow, anything that breathes. */
export function Breathe({
  active,
  duration = 1.6,
  delay = 0,
  from = 0.15,
  to = 1,
  children,
}: {
  active: boolean;
  duration?: number;
  delay?: number;
  from?: number;
  to?: number;
  children: React.ReactNode;
}) {
  const still = useStill();
  if (!active) return null;
  if (still) return <g>{children}</g>;
  return (
    <motion.g
      animate={{ opacity: [from, to, from] }}
      transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
    >
      {children}
    </motion.g>
  );
}
