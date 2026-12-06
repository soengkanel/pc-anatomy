"use client";

// "How it works" scenes for the core of the machine: the case, the CPU, the
// motherboard, the memory, and the graphics card. Each takes the index of
// the step being explained and lights that part of the mechanism.

import { motion } from "framer-motion";
import {
  Arrow,
  Box,
  Breathe,
  Pulse,
  Scene,
  Spin,
  Tag,
  Wire,
  stageState,
  useStill,
} from "./kit";
import { cn } from "@/lib/utils";

type SceneProps = { step: number };

/* ── PC case: air comes in the front, picks up heat, leaves at the back ── */
export function CaseScene({ step }: SceneProps) {
  const still = useStill();
  // Parts warm up on the "pick up the heat" step.
  const hot = step >= 2;

  return (
    <Scene caption="Cool air in at the front, across the hot parts, out at the back.">
      {/* Case shell */}
      <rect
        x="40"
        y="24"
        width="300"
        height="168"
        rx="10"
        className="fill-surface stroke-line-strong"
        strokeWidth="1.4"
      />
      <Tag x={190} y={18} tone="muted">
        CASE
      </Tag>

      {/* Mounted parts, bolted down on step 1 */}
      <Box x={120} y={56} w={92} h={40} label="board" state={stageState(0, step)} />
      <Box x={120} y={116} w={92} h={44} label="GPU" state={stageState(0, step)} />
      <Box x={232} y={56} w={44} h={104} label="PSU" state={stageState(0, step)} />
      {/* The screws that hold everything still */}
      {[
        [124, 60],
        [208, 60],
        [124, 156],
        [208, 156],
      ].map(([cx, cy], i) => (
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={step === 0 ? 3.2 : 2}
          className={step === 0 ? "fill-accent" : "fill-line-strong"}
        />
      ))}

      {/* Heat shimmering off the parts once the air is picking it up */}
      <Breathe active={hot && step === 2}>
        <rect x="120" y="56" width="92" height="40" rx="6" className="fill-amber-400/30" />
        <rect x="120" y="116" width="92" height="44" rx="6" className="fill-amber-400/30" />
      </Breathe>

      {/* Intake fan, front left */}
      <Spin cx={72} cy={108} duration={1.2} active={step >= 1 && !still}>
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <rect
            key={a}
            x="70"
            y="86"
            width="4"
            height="20"
            rx="2"
            className={step >= 1 ? "fill-accent/70" : "fill-line-strong"}
            transform={`rotate(${a} 72 108)`}
          />
        ))}
      </Spin>
      <circle cx="72" cy="108" r="24" className="fill-none stroke-line-strong" strokeWidth="1.2" />
      <Tag x={72} y={146} tone={step === 1 ? "accent" : "muted"}>
        intake
      </Tag>

      {/* Exhaust fan, back right */}
      <Spin cx={308} cy={108} duration={1.2} active={step >= 3 && !still}>
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <rect
            key={a}
            x="306"
            y="86"
            width="4"
            height="20"
            rx="2"
            className={step >= 3 ? "fill-accent/70" : "fill-line-strong"}
            transform={`rotate(${a} 308 108)`}
          />
        ))}
      </Spin>
      <circle cx="308" cy="108" r="24" className="fill-none stroke-line-strong" strokeWidth="1.2" />
      <Tag x={308} y={146} tone={step === 3 ? "accent" : "muted"}>
        exhaust
      </Tag>

      {/* The air itself, travelling the length of the case */}
      <Pulse path={[[16, 108], [100, 108]]} active={step === 1} duration={1.2} />
      <Pulse
        path={[[100, 108], [166, 92], [166, 134], [252, 108]]}
        active={step === 2}
        duration={1.8}
        className="fill-amber-400"
      />
      <Pulse
        path={[[252, 108], [330, 108], [384, 108]]}
        active={step === 3}
        duration={1.2}
        className="fill-amber-400"
      />

      <Arrow x={28} y={108} dir="right" state={stageState(1, step)} />
      <Arrow x={372} y={108} dir="right" state={stageState(3, step)} />
    </Scene>
  );
}

/* ── CPU: one job, from the list to the answer ─────────────────────────
 *
 * Written for students who have never met a computer's insides. No hex, no
 * register names, no binary: RAM is a list of jobs written down, a register
 * is a box that holds one number, and the instruction is a job in plain
 * words. The CPU picks one up, works out what it asks, does it, and writes
 * the answer down.
 * ──────────────────────────────────────────────────────────────────── */

// The little list of jobs in memory. The first two have already been done,
// so the job on screen is the third.
const JOBS = [
  { n: "1", text: "put 5 in box A", done: true },
  { n: "2", text: "put 3 in box B", done: true },
  // A real instruction always names where its answer goes, so this one does
  // too — otherwise the write-back step would put it in box C out of nowhere.
  { n: "3", text: "add A and B → box C", done: false },
  { n: "4", text: "save box C to a file", done: false },
];

export function CpuScene({ step }: SceneProps) {
  const still = useStill();
  // The CPU is holding the job from the fetch onward.
  const holding = step >= 1;
  // It knows what the job asks from the decode onward.
  const understood = step >= 1;
  // The sum has been done.
  const computed = step >= 2;
  // The answer is written down and the list has moved on.
  const written = step >= 3;

  return (
    <Scene
      h={252}
      caption="One job from the list: add the number in box A to the number in box B."
    >
      {/* ── RAM: the list of jobs, written down ───────────────────── */}
      <Tag x={76} y={12} tone={step === 0 ? "accent" : "muted"}>
        RAM
      </Tag>
      <text x={76} y={24} textAnchor="middle" className="fill-muted-2 text-[8.5px]">
        memory · the list of jobs
      </text>
      <rect
        x="8"
        y="30"
        width="136"
        height="122"
        rx="6"
        className="fill-surface stroke-line-strong"
        strokeWidth="1.2"
      />
      {JOBS.map((job, i) => {
        // The job being done, and the one the CPU moves to next.
        const running = i === 2 && !written;
        const nextUp = i === 3 && written;
        const lit = running || nextUp;
        return (
          <g key={job.n}>
            <rect
              x="14"
              y={36 + i * 28}
              width="124"
              height="23"
              rx="4"
              className={
                lit
                  ? "fill-accent/20 stroke-accent"
                  : "fill-surface-2 stroke-line-strong"
              }
              strokeWidth="1.1"
            />
            <text
              x="22"
              y={51 + i * 28}
              className={cn("text-[9px]", lit ? "fill-accent" : "fill-muted-2")}
            >
              {job.n}.
            </text>
            <text
              x="34"
              y={51 + i * 28}
              className={cn(
                "text-[9.5px]",
                lit
                  ? "fill-foreground font-semibold"
                  : job.done
                    ? "fill-muted-2"
                    : "fill-muted"
              )}
            >
              {job.text}
            </text>
            {/* A tick on the jobs already finished */}
            {(job.done || (i === 2 && written)) && (
              <text x={130} y={51 + i * 28} textAnchor="end" className="fill-emerald-400 text-[9px]">
                ✓
              </text>
            )}
          </g>
        );
      })}

      {/* Which job is next — the reason the cycle starts again */}
      <text x={76} y={170} textAnchor="middle" className="fill-muted-2 text-[9.5px]">
        next job:{" "}
        <tspan
          className={cn(
            "text-[11px] font-semibold",
            written ? "fill-emerald-300" : "fill-accent"
          )}
        >
          {written ? "4" : "3"}
        </tspan>
      </text>
      {written && (
        <Breathe active={!still} duration={1.2}>
          <text x={76} y={186} textAnchor="middle" className="fill-emerald-300 text-[9px]">
            …and round again
          </text>
        </Breathe>
      )}

      {/* ── The CPU: the worker ───────────────────────────────────── */}
      <Tag x={276} y={12} tone="muted">
        CPU
      </Tag>
      <text x={276} y={24} textAnchor="middle" className="fill-muted-2 text-[8.5px]">
        the worker
      </text>
      <rect
        x="160"
        y="30"
        width="232"
        height="208"
        rx="8"
        className="fill-surface stroke-line-strong"
        strokeWidth="1.3"
      />

      {/* What it is holding right now */}
      <rect
        x="168"
        y="38"
        width="216"
        height="34"
        rx="5"
        className={
          step <= 1 ? "fill-accent/15 stroke-accent" : "fill-surface-2 stroke-line-strong"
        }
        strokeWidth="1.2"
      />
      <text x="176" y="50" className="fill-muted-2 text-[8px]">
        HOLDING NOW
      </text>
      <text
        x="176"
        y="65"
        className={cn(
          "text-[11.5px]",
          holding ? "fill-foreground font-semibold" : "fill-muted-2"
        )}
      >
        {holding ? "“add A and B → box C”" : "(nothing yet)"}
      </text>

      {/* Fetch: the job travels from the list into the worker's hand */}
      <Wire from={[144, 92]} to={[168, 55]} state={step === 0 ? "current" : "done"} />
      {step === 0 && (
        <>
          <Pulse path={[[144, 92], [168, 55]]} active duration={1.1} />
          <text x={152} y={112} textAnchor="middle" className="fill-accent text-[9px]">
            takes job 3
          </text>
        </>
      )}

      {/* Decode: the job breaks into what to do, and what to do it with */}
      {[
        { head: "what to do", body: "add", x: 166, w: 62, tone: "amber" as const },
        {
          head: "which numbers",
          body: "box A + box B",
          x: 234,
          w: 92,
          tone: "accent" as const,
        },
        {
          head: "where it goes",
          body: "box C",
          x: 332,
          w: 56,
          tone: "emerald" as const,
        },
      ].map((f) => (
        <g key={f.head}>
          <rect
            x={f.x}
            y="86"
            width={f.w}
            height="40"
            rx="5"
            className={
              understood
                ? f.tone === "amber"
                  ? "fill-amber-400/20 stroke-amber-400/70"
                  : f.tone === "emerald"
                    ? "fill-emerald-500/20 stroke-emerald-400/70"
                    : "fill-accent/20 stroke-accent/70"
                : "fill-surface-2 stroke-line-strong"
            }
            strokeWidth="1.1"
          />
          <text
            x={f.x + f.w / 2}
            y="99"
            textAnchor="middle"
            className={cn(
              "text-[8px]",
              step === 1 ? "fill-accent" : "fill-muted-2"
            )}
          >
            {f.head}
          </text>
          <text
            x={f.x + f.w / 2}
            y="116"
            textAnchor="middle"
            className={cn(
              "text-[11px] font-semibold",
              understood ? "fill-foreground" : "fill-muted-2"
            )}
          >
            {f.body}
          </text>
          {/* The job splitting in two as it is understood */}
          {step === 1 && (
            <Pulse
              path={[
                [276, 72],
                [f.x + f.w / 2, 86],
              ]}
              active
              duration={1}
              delay={f.x === 166 ? 0 : f.x === 234 ? 0.18 : 0.36}
              r={3}
            />
          )}
        </g>
      ))}

      {/* Execute: the sum itself, in numbers a student can check */}
      <rect
        x="196"
        y="138"
        width="160"
        height="38"
        rx="6"
        className={
          step === 2
            ? "fill-accent/20 stroke-accent"
            : computed
              ? "fill-surface-2 stroke-accent/50"
              : "fill-surface-2 stroke-line-strong"
        }
        strokeWidth="1.2"
      />
      <text
        x="276"
        y="164"
        textAnchor="middle"
        className={cn(
          "text-[17px] font-semibold",
          computed ? "fill-foreground" : "fill-muted-2"
        )}
      >
        {computed ? "5 + 3 = 8" : "5 + 3 = ?"}
      </text>

      {/* The boxes that hold the numbers */}
      {[
        { name: "box A", value: "5", x: 168 },
        { name: "box B", value: "3", x: 244 },
        { name: "box C", value: written ? "8" : "–", x: 320 },
      ].map((b) => {
        const source = step === 2 && b.name !== "box C";
        const target = written && b.name === "box C";
        return (
          <g key={b.name}>
            <rect
              x={b.x}
              y="190"
              width="64"
              height="38"
              rx="5"
              className={
                target
                  ? "fill-emerald-500/20 stroke-emerald-400"
                  : source
                    ? "fill-accent/20 stroke-accent"
                    : "fill-surface-2 stroke-line-strong"
              }
              strokeWidth="1.2"
            />
            <text x={b.x + 32} y="204" textAnchor="middle" className="fill-muted-2 text-[8.5px]">
              {b.name}
            </text>
            <text
              x={b.x + 32}
              y="221"
              textAnchor="middle"
              className={cn(
                "text-[15px] font-semibold",
                target
                  ? "fill-emerald-300"
                  : b.value === "–"
                    ? "fill-muted-2"
                    : "fill-foreground"
              )}
            >
              {b.value}
            </text>
          </g>
        );
      })}

      {/* The numbers coming out of their boxes to be added */}
      {step === 2 && (
        <>
          <Pulse path={[[200, 190], [240, 176]]} active duration={1} />
          <Pulse path={[[276, 190], [276, 176]]} active duration={1} delay={0.2} />
        </>
      )}

      {/* Write back: the answer goes into a box of its own */}
      {written && (
        <Pulse
          path={[
            [340, 176],
            [352, 190],
          ]}
          active
          duration={1}
          className="fill-emerald-400"
        />
      )}
    </Scene>
  );
}

/* ── Motherboard: power spreads out, data crosses, the chipset keeps order ── */
export function MotherboardScene({ step }: SceneProps) {
  const still = useStill();
  return (
    <Scene caption="Power arrives once and spreads; data crosses the board between parts.">
      {/* The board */}
      <rect
        x="18"
        y="16"
        width="364"
        height="184"
        rx="8"
        className="fill-surface stroke-line-strong"
        strokeWidth="1.4"
      />

      {/* 24-pin power connector on the left edge */}
      <rect
        x="10"
        y="78"
        width="20"
        height="56"
        rx="3"
        className={step === 0 ? "fill-amber-400/30 stroke-amber-400" : "fill-surface-2 stroke-line-strong"}
        strokeWidth="1.4"
      />
      <Tag x={44} y={150} anchor="start" tone={step === 0 ? "warn" : "muted"}>
        24-pin power
      </Tag>

      {/* CPU socket, RAM slots, GPU slot, chipset */}
      <Box x={92} y={54} w={76} h={66} label="CPU" state={step === 2 ? "current" : "todo"} />
      {[0, 1].map((i) => (
        <Box
          key={i}
          x={210 + i * 26}
          y={40}
          w={16}
          h={94}
          rx={3}
          state={step === 2 ? "current" : "todo"}
        />
      ))}
      <Tag x={234} y={28} tone="muted">
        RAM
      </Tag>
      <Box x={92} y={148} w={180} h={26} label="PCIe ×16 — graphics" rx={4} state={step === 2 ? "current" : "todo"} />
      <Box x={286} y={96} w={72} h={48} label="chipset" state={step === 3 ? "current" : "todo"} />

      {/* Power traces, filling from the connector outward */}
      {[
        { d: "M 30 106 L 70 106 L 70 86 L 92 86", to: "CPU" },
        { d: "M 30 106 L 70 106 L 70 70 L 196 70 L 196 54 L 210 54", to: "RAM" },
        { d: "M 30 106 L 70 106 L 70 161 L 92 161", to: "GPU" },
      ].map((t, i) => (
        <g key={t.to}>
          <path
            d={t.d}
            fill="none"
            strokeWidth="1.6"
            className={step >= 1 ? "stroke-amber-400/70" : "stroke-line-strong"}
            strokeDasharray={step >= 1 ? undefined : "3 4"}
          />
          {step === 1 && !still && (
            <motion.path
              d={t.d}
              fill="none"
              strokeWidth="2.2"
              className="stroke-amber-300"
              initial={{ pathLength: 0, opacity: 0.9 }}
              animate={{ pathLength: 1, opacity: [0.9, 0.9, 0] }}
              transition={{ duration: 1.4, delay: i * 0.18, repeat: Infinity, ease: "easeOut" }}
            />
          )}
        </g>
      ))}

      {/* Data lines between CPU, memory and graphics */}
      <Wire from={[168, 76]} to={[210, 76]} state={step === 2 ? "current" : "todo"} />
      <Wire from={[130, 120]} to={[130, 148]} state={step === 2 ? "current" : "todo"} />
      <Wire from={[168, 100]} to={[286, 112]} state={step >= 2 ? "current" : "todo"} />

      <Pulse path={[[168, 76], [210, 76]]} active={step === 2} duration={0.8} />
      <Pulse path={[[210, 76], [168, 76]]} active={step === 2} duration={0.8} delay={0.4} />
      <Pulse path={[[130, 148], [130, 120]]} active={step === 2} duration={0.9} delay={0.2} />

      {/* The chipset taking turns, so two parts never talk at once */}
      <Pulse path={[[286, 112], [180, 92]]} active={step === 3} duration={1.1} />
      <Pulse path={[[286, 126], [180, 161]]} active={step === 3} duration={1.1} delay={0.55} />
      <Tag x={322} y={160} tone={step === 3 ? "accent" : "muted"}>
        one at a time
      </Tag>
    </Scene>
  );
}

/* ── RAM: work moves in from storage, is used, spills back, then vanishes ── */
export function RamScene({ step }: SceneProps) {
  const still = useStill();
  // Cells fill as work loads in, and empty when the power goes.
  const filled = step === 3 ? 0 : step === 0 ? 3 : step === 1 ? 6 : 5;

  return (
    <Scene caption="Work lives in RAM while it is being used — and only while there is power.">
      <Box x={10} y={74} w={78} h={66} label="storage" sub="slow" state={stageState(0, step)} />
      <Box x={312} y={74} w={78} h={66} label="CPU" sub="fast" state={stageState(1, step)} />

      {/* The memory module itself */}
      <rect
        x="112"
        y="62"
        width="176"
        height="90"
        rx="8"
        className="fill-surface stroke-line-strong"
        strokeWidth="1.4"
      />
      <Tag x={200} y={54} tone={step === 3 ? "warn" : "accent"}>
        RAM
      </Tag>
      {Array.from({ length: 8 }).map((_, i) => {
        const on = i < filled;
        return (
          <rect
            key={i}
            x={124 + (i % 4) * 40}
            y={78 + Math.floor(i / 4) * 34}
            width="32"
            height="26"
            rx="3"
            className={
              on ? "fill-accent/40 stroke-accent/70" : "fill-surface-2 stroke-line-strong"
            }
            strokeWidth="1.2"
          />
        );
      })}

      {/* Loading in from storage */}
      <Pulse path={[[88, 107], [124, 92]]} active={step === 0} duration={1.1} />
      {/* The CPU working on it, both directions, quickly */}
      <Pulse path={[[288, 100], [312, 100]]} active={step === 1} duration={0.5} />
      <Pulse path={[[312, 116], [288, 116]]} active={step === 1} duration={0.5} delay={0.25} />
      {/* Spilling the least-used work back out */}
      <Pulse path={[[124, 126], [88, 120]]} active={step === 2} duration={1.3} />
      <Tag x={200} y={172} tone={step === 2 ? "accent" : "muted"}>
        {step === 2 ? "full — oldest work pushed back to storage" : ""}
      </Tag>

      {/* Power cut: everything held here is gone */}
      {step === 3 && (
        <>
          <Breathe active={!still} duration={1.2}>
            <text x={200} y={118} textAnchor="middle" className="fill-amber-400 text-[13px] font-semibold">
              power off → blank
            </text>
          </Breathe>
          <Tag x={200} y={172} tone="warn">
            which is why unsaved work disappears
          </Tag>
        </>
      )}
    </Scene>
  );
}

/* ── GPU: one scene split across many cores, all at once ── */
export function GpuScene({ step }: SceneProps) {
  const cols = 8;
  const rows = 4;

  return (
    <Scene caption="The same small sum, run on thousands of cores at the same moment.">
      <Box x={8} y={78} w={68} h={58} label="scene" state={stageState(0, step)} />
      {/* The description the program hands over */}
      {step === 0 && (
        <>
          <path d="M 24 112 L 42 92 L 60 112 Z" className="fill-accent/50" />
          <Tag x={42} y={150} tone="accent">
            shapes · light
          </Tag>
        </>
      )}

      {/* Fanning the work out to the cores */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <Wire
            from={[76, 107]}
            to={[128, 56 + i * 32]}
            state={step >= 1 ? "current" : "todo"}
          />
          <Pulse
            path={[
              [76, 107],
              [128, 56 + i * 32],
            ]}
            active={step === 1}
            duration={0.9}
            delay={i * 0.12}
            r={3}
          />
        </g>
      ))}

      {/* The core grid */}
      <rect
        x="128"
        y="40"
        width="168"
        height="136"
        rx="8"
        className="fill-surface stroke-line-strong"
        strokeWidth="1.4"
      />
      {Array.from({ length: cols * rows }).map((_, i) => {
        const x = 138 + (i % cols) * 20;
        const y = 50 + Math.floor(i / cols) * 32;
        const lit = step >= 2;
        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width="14"
              height="22"
              rx="2"
              className={lit ? "fill-accent/30 stroke-accent/60" : "fill-surface-2 stroke-line-strong"}
              strokeWidth="1"
            />
            {/* Every core flashing together is the whole point */}
            {step === 2 && (
              <Breathe active duration={1.1} delay={(i % cols) * 0.02}>
                <rect x={x} y={y} width="14" height="22" rx="2" className="fill-accent/70" />
              </Breathe>
            )}
          </g>
        );
      })}
      <Tag x={212} y={190} tone={step === 2 ? "accent" : "muted"}>
        thousands of cores · one job each
      </Tag>

      {/* Out to the screen */}
      <rect
        x="314"
        y="74"
        width="74"
        height="56"
        rx="5"
        className={
          step === 3 ? "fill-accent/20 stroke-accent" : "fill-surface stroke-line-strong"
        }
        strokeWidth="1.4"
      />
      <rect x="342" y="130" width="18" height="10" className="fill-line-strong" />
      <Wire from={[296, 102]} to={[314, 102]} state={stageState(3, step)} />
      <Pulse path={[[296, 102], [314, 102]]} active={step === 3} duration={0.6} />
      {step === 3 && (
        <Breathe active duration={0.5}>
          <rect x="320" y="80" width="62" height="44" rx="3" className="fill-accent/40" />
        </Breathe>
      )}
      <Tag x={351} y={152} tone={step === 3 ? "accent" : "muted"}>
        60+ frames / s
      </Tag>
    </Scene>
  );
}
