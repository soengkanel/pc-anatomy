"use client";

// "How it works" scenes for the three ways a computer keeps files: charge
// trapped in flash cells, the same cells on a faster road, and magnetism on
// a spinning disc.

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
  useStill,
} from "./kit";

type SceneProps = { step: number };

/* ── SSD: write, hold, read, erase — charge trapped in a cell ── */
export function SsdScene({ step }: SceneProps) {
  const still = useStill();
  // The cell in the middle is the one we follow through its whole life.
  const focus = 2;
  // How many electrons sit in the focused cell at this step.
  const charged = step === 0 || step === 1 || step === 2;

  return (
    <Scene caption="A charge pushed into a cell, trapped there, read back, then cleared.">
      {/* The row of cells */}
      {Array.from({ length: 5 }).map((_, i) => {
        const x = 30 + i * 70;
        const isFocus = i === focus;
        const on = isFocus ? charged : i % 2 === 0;
        return (
          <g key={i}>
            <rect
              x={x}
              y="76"
              width="54"
              height="58"
              rx="6"
              className={
                isFocus && step >= 0
                  ? "fill-accent/15 stroke-accent"
                  : "fill-surface stroke-line-strong"
              }
              strokeWidth="1.4"
            />
            {/* The floating gate: where the charge actually sits */}
            <rect
              x={x + 10}
              y="94"
              width="34"
              height="22"
              rx="3"
              className={on ? "fill-accent/50 stroke-accent/70" : "fill-surface-2 stroke-line-strong"}
              strokeWidth="1.1"
            />
            {/* Electrons */}
            {on &&
              [0, 1, 2].map((e) => (
                <circle key={e} cx={x + 18 + e * 9} cy={105} r="2.6" className="fill-accent" />
              ))}
            <Tag x={x + 27} y={148} tone={isFocus ? "accent" : "muted"}>
              {on ? "1" : "0"}
            </Tag>
          </g>
        );
      })}
      <Tag x={200} y={64} tone="muted">
        flash cells — nothing moves
      </Tag>

      {/* Step 1 · pushing charge in */}
      {step === 0 && (
        <>
          <Arrow x={197} y={60} dir="down" state="current" />
          <Pulse path={[[197, 40], [197, 94]]} active duration={1} />
          <Tag x={197} y={34} tone="accent">
            push charge in
          </Tag>
        </>
      )}

      {/* Step 2 · it stays, with no power at all */}
      {step === 1 && (
        <>
          <Breathe active={!still} duration={2}>
            <rect x="170" y="76" width="54" height="58" rx="6" className="fill-accent/20" />
          </Breathe>
          <Tag x={197} y={34} tone="accent">
            unplugged — and it stays
          </Tag>
          <Tag x={197} y={174} tone="muted">
            for years
          </Tag>
        </>
      )}

      {/* Step 3 · sensing what is in there */}
      {step === 2 && (
        <>
          <Box x={150} y={10} w={94} h={28} label="sense" state="current" rx={6} />
          <Wire from={[197, 38]} to={[197, 76]} state="current" />
          <Pulse path={[[197, 94], [197, 38]]} active duration={0.9} />
          <Tag x={274} y={30} anchor="start" tone="accent">
            reads &ldquo;1&rdquo;
          </Tag>
        </>
      )}

      {/* Step 4 · clearing it for re-use, and the wear that costs */}
      {step === 3 && (
        <>
          <Tag x={197} y={34} tone="warn">
            erase — charge cleared
          </Tag>
          {!still && (
            <motion.g
              animate={{ opacity: [1, 0], y: [0, -26] }}
              transition={{ duration: 1.3, repeat: Infinity, ease: "easeOut" }}
            >
              {[0, 1, 2].map((e) => (
                <circle key={e} cx={188 + e * 9} cy={105} r="2.6" className="fill-amber-400" />
              ))}
            </motion.g>
          )}
          <Tag x={200} y={176} tone="warn">
            every cell survives only so many erases
          </Tag>
        </>
      )}
    </Scene>
  );
}

/* ── M.2 NVMe: same chips, a much wider road to the CPU ── */
export function M2Scene({ step }: SceneProps) {
  const still = useStill();
  return (
    <Scene caption="The chips are ordinary — the speed comes from the road they sit on.">
      {/* The slow way round, for comparison */}
      <Box x={10} y={22} w={66} h={34} label="SATA" state="todo" rx={6} />
      <Wire from={[76, 39]} to={[320, 39]} state="todo" dashed />
      <Pulse path={[[76, 39], [320, 39]]} active={step >= 1} duration={3.4} r={3} className="fill-muted-2" />
      <Tag x={198} y={30} tone="muted">
        one narrow cable
      </Tag>

      {/* The board, with the stick screwed flat onto it */}
      <rect
        x="10"
        y="78"
        width="310"
        height="118"
        rx="8"
        className="fill-surface stroke-line-strong"
        strokeWidth="1.4"
      />
      <rect
        x={step === 0 ? 30 : 26}
        y="92"
        width="150"
        height="34"
        rx="4"
        className={
          step === 0 ? "fill-accent/25 stroke-accent" : "fill-surface-2 stroke-accent/50"
        }
        strokeWidth="1.4"
      />
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={38 + i * 46}
          y="99"
          width="36"
          height="20"
          rx="2"
          className="fill-surface stroke-line-strong"
          strokeWidth="1"
        />
      ))}
      <circle cx="188" cy="109" r="4" className={step === 0 ? "fill-accent" : "fill-line-strong"} />
      <Tag x={100} y={140} tone={step === 0 ? "accent" : "muted"}>
        M.2 stick · one screw
      </Tag>

      {/* The four PCIe lanes running to the CPU */}
      {[0, 1, 2, 3].map((i) => {
        const y = 152 + i * 11;
        const lit = step >= 1;
        return (
          <g key={i}>
            <line
              x1="60"
              y1={y}
              x2="300"
              y2={y}
              className={lit ? "stroke-accent/70" : "stroke-line-strong"}
              strokeWidth="1.6"
            />
            <Pulse
              path={[
                [60, y],
                [300, y],
              ]}
              active={step === 1 || step === 2}
              duration={step === 2 ? 0.7 : 1.2}
              delay={step === 2 ? i * 0.08 : i * 0.3}
              r={3}
            />
            {/* A second wave, to show many requests in flight at once */}
            <Pulse
              path={[
                [60, y],
                [300, y],
              ]}
              active={step === 2}
              duration={0.7}
              delay={0.35 + i * 0.08}
              r={3}
            />
          </g>
        );
      })}
      <Tag x={180} y={210} tone={step >= 1 ? "accent" : "muted"}>
        four wide lanes, straight to the CPU
      </Tag>

      <Box x={330} y={88} w={60} h={108} label="CPU" state={step >= 1 ? "current" : "todo"} />

      {/* Heat, and the drive slowing itself to stay safe */}
      {step === 3 && (
        <>
          <Breathe active={!still} duration={1.2}>
            <rect x="26" y="92" width="154" height="34" rx="4" className="fill-amber-400/40" />
          </Breathe>
          <Tag x={103} y={84} tone="warn">
            hot → slows itself down
          </Tag>
        </>
      )}
    </Scene>
  );
}

/* ── Hard drive: spin, seek, wait, then read the magnetism ── */
export function HddScene({ step }: SceneProps) {
  const still = useStill();
  const cx = 150;
  const cy = 108;
  // The arm swings outward once it is seeking.
  const armAngle = step >= 1 ? -22 : 10;

  return (
    <Scene caption="The disc spins, the arm swings, and the data has to come round.">
      {/* Platter */}
      <circle cx={cx} cy={cy} r="86" className="fill-surface stroke-line-strong" strokeWidth="1.4" />
      <circle cx={cx} cy={cy} r="58" className="fill-none stroke-line-strong" strokeWidth="1" strokeDasharray="2 5" />
      <circle cx={cx} cy={cy} r="34" className="fill-none stroke-line-strong" strokeWidth="1" strokeDasharray="2 5" />

      {/* The spinning surface, with the wanted sector marked on it */}
      <Spin cx={cx} cy={cy} duration={step >= 2 ? 2.6 : 1.1} active={!still}>
        {Array.from({ length: 12 }).map((_, i) => (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={cx + 86 * Math.cos((i * 30 * Math.PI) / 180)}
            y2={cy + 86 * Math.sin((i * 30 * Math.PI) / 180)}
            className="stroke-line-strong"
            strokeWidth="0.8"
          />
        ))}
        {/* The block we are after */}
        <path
          d={`M ${cx + 62} ${cy - 18} A 66 66 0 0 1 ${cx + 62} ${cy + 18} L ${cx + 48} ${cy + 14} A 50 50 0 0 0 ${cx + 48} ${cy - 14} Z`}
          className={step >= 2 ? "fill-accent/80" : "fill-accent/35"}
        />
      </Spin>
      <circle cx={cx} cy={cy} r="12" className="fill-surface-2 stroke-line-strong" strokeWidth="1.2" />

      {/* The arm, pivoting in from the right */}
      <motion.g
        animate={{ rotate: armAngle }}
        transition={{ duration: 0.6, ease: "easeInOut" }}
        style={{ transformOrigin: "320px 170px" }}
      >
        <line
          x1="320"
          y1="170"
          x2="196"
          y2="86"
          className={step >= 1 ? "stroke-accent" : "stroke-line-strong"}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle
          cx="196"
          cy="86"
          r="6"
          className={step === 3 ? "fill-accent" : "fill-surface-2 stroke-line-strong"}
          strokeWidth="1.2"
        />
        {/* The head reading, right at the tip */}
        {step === 3 && (
          <Breathe active={!still} duration={0.7}>
            <circle cx="196" cy="86" r="12" className="fill-accent/40" />
          </Breathe>
        )}
      </motion.g>
      <circle cx="320" cy="170" r="8" className="fill-surface-2 stroke-line-strong" strokeWidth="1.2" />

      {/* What is happening right now */}
      {step === 0 && <Tag x={330} y={40} anchor="end" tone="accent">7,200 turns a minute</Tag>}
      {step === 1 && <Tag x={330} y={40} anchor="end" tone="accent">arm swings to the right ring</Tag>}
      {step === 2 && <Tag x={330} y={40} anchor="end" tone="accent">…waiting for the block to arrive</Tag>}
      {step === 3 && (
        <>
          <Tag x={330} y={40} anchor="end" tone="accent">reading the magnetism</Tag>
          {[0, 1, 2, 3].map((i) => (
            <Breathe key={i} active={!still} duration={0.9} delay={i * 0.15}>
              <text x={250 + i * 20} y={200} className="fill-accent text-[11px]">
                {i % 2 === 0 ? "1" : "0"}
              </text>
            </Breathe>
          ))}
        </>
      )}
    </Scene>
  );
}
