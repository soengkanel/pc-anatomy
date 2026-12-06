"use client";

// "How it works" scenes for everything to do with power and heat: turning
// wall electricity into something a chip can use, moving heat out of the
// case, and keeping the supply steady when the grid is not.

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

// Builds a wave as an SVG path: `kind` decides what the electricity looks
// like at that point in the chain.
function wavePath(
  kind: "ac" | "small" | "rectified" | "smooth",
  x: number,
  y: number,
  w: number,
  amp: number
) {
  const pts: string[] = [];
  const steps = 48;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const raw = Math.sin(t * Math.PI * 4);
    let v: number;
    if (kind === "ac") v = raw;
    else if (kind === "small") v = raw * 0.45;
    else if (kind === "rectified") v = Math.abs(raw) * 0.45;
    else v = 0.42 + Math.abs(raw) * 0.03; // smoothed, barely rippling
    pts.push(`${i === 0 ? "M" : "L"} ${x + t * w} ${y - v * amp}`);
  }
  return pts.join(" ");
}

/* ── PSU: wild wall power turned into something steady ── */
export function PsuScene({ step }: SceneProps) {
  const still = useStill();
  const panels = [
    { kind: "ac" as const, label: "wall AC", sub: "high, reversing" },
    { kind: "small" as const, label: "stepped down", sub: "low, still AC" },
    { kind: "rectified" as const, label: "straightened", sub: "one direction" },
    { kind: "smooth" as const, label: "smoothed", sub: "steady DC" },
  ];

  return (
    <Scene caption="Each stage tames the wave a little more, until a chip can drink it.">
      {panels.map((p, i) => {
        // Panel 0 is the wall supply before anything is done to it, so the
        // panel a stage produces is the one after it.
        const produced = Math.min(step + 1, panels.length - 1);
        const state =
          i === produced ? "current" : i < produced ? "done" : "todo";
        const x = 8 + i * 98;
        const lit = i <= produced;
        return (
          <g key={p.label}>
            <rect
              x={x}
              y="40"
              width="90"
              height="84"
              rx="6"
              className={
                state === "current"
                  ? "fill-accent/15 stroke-accent"
                  : lit
                    ? "fill-surface stroke-accent/50"
                    : "fill-surface stroke-line-strong"
              }
              strokeWidth="1.4"
            />
            {/* The zero line, so the shape of the wave is readable */}
            <line
              x1={x + 6}
              y1="88"
              x2={x + 84}
              y2="88"
              className="stroke-line-strong"
              strokeWidth="0.8"
              strokeDasharray="2 3"
            />
            <path
              d={wavePath(p.kind, x + 6, 88, 78, 34)}
              fill="none"
              strokeWidth="2"
              className={
                state === "current"
                  ? "stroke-accent"
                  : lit
                    ? "stroke-accent/50"
                    : "stroke-line-strong"
              }
            />
            <Tag x={x + 45} y={140} tone={state === "current" ? "accent" : "muted"}>
              {p.label}
            </Tag>
            <Tag x={x + 45} y={154} tone="muted">
              {p.sub}
            </Tag>
            {i < 3 && <Arrow x={x + 94} y={82} state={i < produced ? "done" : "todo"} />}
          </g>
        );
      })}

      {/* On the last stage, the regulator catching a sudden demand */}
      {step === 3 && !still && (
        <motion.g
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, times: [0, 0.3, 1] }}
        >
          <path d="M 318 70 L 330 70 L 334 82 L 342 70 L 380 70" fill="none" className="stroke-amber-400" strokeWidth="2" />
          <Tag x={350} y={30} tone="warn">
            load jumps
          </Tag>
        </motion.g>
      )}
      <Tag x={200} y={186} tone={step === 3 ? "accent" : "muted"}>
        {step === 3
          ? "the control circuit corrects it before anything notices"
          : "chips need a line that never wavers"}
      </Tag>
    </Scene>
  );
}

/* ── CPU cooler: a chain of hands carrying heat to the air ── */
export function CoolerScene({ step }: SceneProps) {
  const still = useStill();
  return (
    <Scene caption="Heat cannot be destroyed — each layer just hands it on.">
      {/* The fan on top */}
      <Spin cx={200} cy={40} duration={0.8} active={step === 3 && !still}>
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <ellipse
            key={a}
            cx="200"
            cy="26"
            rx="5"
            ry="13"
            className={step === 3 ? "fill-accent/70" : "fill-line-strong"}
            transform={`rotate(${a} 200 40)`}
          />
        ))}
      </Spin>
      <circle cx="200" cy="40" r="30" className="fill-none stroke-line-strong" strokeWidth="1.2" />
      <Tag x={262} y={44} anchor="start" tone={step === 3 ? "accent" : "muted"}>
        fan
      </Tag>

      {/* The fins */}
      <g>
        {Array.from({ length: 11 }).map((_, i) => (
          <rect
            key={i}
            x={128 + i * 14}
            y="78"
            width="8"
            height="36"
            rx="2"
            className={
              step >= 2 ? "fill-accent/25 stroke-accent/60" : "fill-surface stroke-line-strong"
            }
            strokeWidth="1"
          />
        ))}
      </g>
      <Tag x={262} y={100} anchor="start" tone={step === 2 ? "accent" : "muted"}>
        fins · big surface
      </Tag>

      {/* Heat pipes, with liquid cycling inside them */}
      {[168, 200, 232].map((x, i) => (
        <g key={x}>
          <rect
            x={x - 4}
            y="114"
            width="8"
            height="32"
            rx="4"
            className={
              step >= 1 ? "fill-accent/20 stroke-accent/70" : "fill-surface stroke-line-strong"
            }
            strokeWidth="1.2"
          />
          <Pulse
            path={[
              [x, 146],
              [x, 114],
            ]}
            active={step === 1}
            duration={1}
            delay={i * 0.2}
            r={3}
          />
        </g>
      ))}
      <Tag x={262} y={134} anchor="start" tone={step === 1 ? "accent" : "muted"}>
        heat pipes
      </Tag>

      {/* Base plate, paste, and the chip underneath */}
      <rect
        x="140"
        y="146"
        width="120"
        height="12"
        rx="2"
        className={step >= 0 ? "fill-accent/25 stroke-accent/70" : "fill-surface stroke-line-strong"}
        strokeWidth="1.2"
      />
      <rect
        x="140"
        y="158"
        width="120"
        height="6"
        className={step === 0 ? "fill-amber-400/70" : "fill-amber-400/25"}
      />
      <rect
        x="150"
        y="164"
        width="100"
        height="24"
        rx="3"
        className="fill-surface-2 stroke-line-strong"
        strokeWidth="1.2"
      />
      <Tag x={200} y={181} tone="muted">
        CPU
      </Tag>
      <Tag x={132} y={164} anchor="end" tone={step === 0 ? "warn" : "muted"}>
        paste
      </Tag>

      {/* Heat rising up the chain, one layer at a time */}
      <Pulse path={[[200, 170], [200, 150]]} active={step === 0} duration={1} className="fill-amber-400" />
      <Pulse path={[[200, 114], [200, 96]]} active={step === 2} duration={1} className="fill-amber-400" />
      {step === 3 &&
        [160, 200, 240].map((x, i) => (
          <Pulse
            key={x}
            path={[
              [x, 78],
              [x, 20],
            ]}
            active
            duration={1.1}
            delay={i * 0.18}
            className="fill-amber-400"
          />
        ))}

      {step === 0 && (
        <Tag x={200} y={206} tone="warn">
          paste only fills the microscopic gaps — thin is better
        </Tag>
      )}
    </Scene>
  );
}

/* ── Case fans: air is the thing that actually carries heat away ── */
export function FansScene({ step }: SceneProps) {
  const still = useStill();
  return (
    <Scene caption="The fan does not cool anything — the air it moves does.">
      <rect
        x="54"
        y="28"
        width="292"
        height="152"
        rx="8"
        className="fill-surface stroke-line-strong"
        strokeWidth="1.4"
      />

      {/* Front fan, pushing air in */}
      <Spin cx={78} cy={104} duration={0.9} active={step >= 0 && !still}>
        {[0, 51, 102, 153, 204, 255, 306].map((a) => (
          <ellipse
            key={a}
            cx="78"
            cy="88"
            rx="4"
            ry="12"
            className={step === 0 ? "fill-accent" : "fill-accent/50"}
            transform={`rotate(${a} 78 104)`}
          />
        ))}
      </Spin>
      <circle cx="78" cy="104" r="26" className="fill-none stroke-line-strong" strokeWidth="1.2" />

      {/* Rear fan, pulling air out */}
      <Spin cx={322} cy={104} duration={0.9} active={step >= 1 && !still}>
        {[0, 51, 102, 153, 204, 255, 306].map((a) => (
          <ellipse
            key={a}
            cx="322"
            cy="88"
            rx="4"
            ry="12"
            className={step >= 1 ? "fill-accent/70" : "fill-line-strong"}
            transform={`rotate(${a} 322 104)`}
          />
        ))}
      </Spin>
      <circle cx="322" cy="104" r="26" className="fill-none stroke-line-strong" strokeWidth="1.2" />

      {/* Two hot parts sitting in the stream */}
      <Box x={140} y={62} w={54} h={34} label="CPU" state={step === 2 ? "current" : "todo"} />
      <Box x={212} y={112} w={62} h={34} label="GPU" state={step === 2 ? "current" : "todo"} />
      <Breathe active={step === 2 && !still} duration={1.4}>
        <rect x="140" y="62" width="54" height="34" rx="6" className="fill-amber-400/35" />
        <rect x="212" y="112" width="62" height="34" rx="6" className="fill-amber-400/35" />
      </Breathe>

      {/* The stream itself */}
      {[78, 104, 130].map((y, i) => (
        <g key={y}>
          <line
            x1="104"
            y1={y}
            x2="296"
            y2={y}
            className={step >= 1 ? "stroke-accent/30" : "stroke-line-strong"}
            strokeWidth="1"
            strokeDasharray="4 6"
          />
          <Pulse
            path={[
              [104, y],
              [296, y],
            ]}
            active={step >= 0 && step <= 2}
            duration={1.8}
            delay={i * 0.3}
            r={3.4}
            className={step === 2 ? "fill-amber-400" : "fill-accent"}
          />
        </g>
      ))}
      {/* Out the back */}
      <Pulse path={[[296, 104], [384, 104]]} active={step === 1 || step === 2} duration={1.1} className="fill-amber-400" />
      <Pulse path={[[14, 104], [52, 104]]} active={step <= 2} duration={1.1} />

      <Tag x={78} y={150} tone={step === 0 ? "accent" : "muted"}>
        in
      </Tag>
      <Tag x={322} y={150} tone={step === 1 ? "accent" : "muted"}>
        out
      </Tag>

      {/* Pressure keeping dust out of the seams */}
      {step === 3 && (
        <>
          {[52, 200, 344].map((x, i) => (
            <Pulse
              key={x}
              path={[
                [x, 28],
                [x, 6],
              ]}
              active
              duration={1.2}
              delay={i * 0.2}
              r={2.4}
              className="fill-muted-2"
            />
          ))}
          <Tag x={200} y={202} tone="accent">
            a little more air in than out → dust pushed back out of the gaps
          </Tag>
        </>
      )}
    </Scene>
  );
}

/* ── UPS: the battery that takes over before the PC notices ── */
export function UpsScene({ step }: SceneProps) {
  const still = useStill();
  const onBattery = step >= 2;

  return (
    <Scene caption="Watching the mains, ready to take over in under a hundredth of a second.">
      {/* Mains in */}
      <Box x={8} y={78} w={70} h={48} label="mains" state={step === 0 ? "current" : "todo"} />
      <Wire from={[78, 102]} to={[150, 102]} state={onBattery ? "todo" : "current"} dashed={onBattery} />
      {/* The break in the supply */}
      {onBattery && (
        <g>
          <line x1="106" y1="88" x2="122" y2="116" className="stroke-amber-400" strokeWidth="2" />
          <line x1="122" y1="88" x2="106" y2="116" className="stroke-amber-400" strokeWidth="2" />
          <Tag x={114} y={72} tone="warn">
            cut
          </Tag>
        </g>
      )}
      <Pulse path={[[78, 102], [150, 102]]} active={!onBattery} duration={1.1} />

      {/* The UPS itself */}
      <rect
        x="150"
        y="46"
        width="118"
        height="118"
        rx="8"
        className="fill-surface stroke-line-strong"
        strokeWidth="1.4"
      />
      <Tag x={209} y={38} tone="muted">
        UPS
      </Tag>

      {/* A meter watching the incoming voltage */}
      <rect
        x="164"
        y="58"
        width="90"
        height="26"
        rx="4"
        className={step === 0 ? "fill-accent/20 stroke-accent" : "fill-surface-2 stroke-line-strong"}
        strokeWidth="1.2"
      />
      {step === 0 && !still ? (
        <motion.path
          d="M 170 71 L 186 71 L 194 63 L 202 79 L 212 71 L 248 71"
          fill="none"
          className="stroke-accent"
          strokeWidth="1.6"
          animate={{ pathLength: [0, 1] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
        />
      ) : (
        <line x1="170" y1="71" x2="248" y2="71" className="stroke-line-strong" strokeWidth="1.4" />
      )}
      <Tag x={209} y={96} tone={step === 0 ? "accent" : "muted"}>
        watching
      </Tag>

      {/* The battery, charging or discharging */}
      <rect
        x="164"
        y="108"
        width="90"
        height="34"
        rx="4"
        className={
          onBattery ? "fill-accent/25 stroke-accent" : "fill-surface-2 stroke-line-strong"
        }
        strokeWidth="1.2"
      />
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={170 + i * 21}
          y="114"
          width="16"
          height="22"
          rx="2"
          className={
            step === 1 || onBattery ? "fill-accent/70" : "fill-line-strong"
          }
        />
      ))}
      <Tag x={209} y={156} tone={step === 1 ? "accent" : "muted"}>
        {step === 1 ? "topping up" : "battery"}
      </Tag>

      {/* Out to the PC — the line that must never break */}
      <Wire from={[268, 102]} to={[330, 102]} state="current" />
      <Pulse
        path={[
          [209, onBattery ? 125 : 71],
          [268, 102],
          [330, 102],
        ]}
        active
        duration={1}
        className={onBattery ? "fill-accent" : "fill-accent"}
      />
      <Box x={330} y={70} w={62} h={64} label="PC" state="current" />
      <Tag x={361} y={150} tone="accent">
        never drops
      </Tag>

      {/* The warning, so there is time to save */}
      {step === 3 && (
        <Breathe active={!still} duration={0.9}>
          <text x={209} y={192} textAnchor="middle" className="fill-amber-400 text-[11px] font-semibold">
            beep — save your work
          </text>
        </Breathe>
      )}
    </Scene>
  );
}

/* ── AVR: a thermostat for voltage ── */
export function AvrScene({ step }: SceneProps) {
  const still = useStill();
  // The tap the regulator has selected.
  const tap = step >= 2 ? 1 : 2;

  return (
    <Scene caption="Measure, compare, correct — in both directions, all day long.">
      {/* Incoming voltage, wobbling badly */}
      <Tag x={62} y={30} tone="muted">
        from the grid
      </Tag>
      <rect x="18" y="40" width="88" height="130" rx="6" className="fill-surface stroke-line-strong" strokeWidth="1.4" />
      {step === 0 && !still ? (
        <motion.path
          d="M 26 120 L 42 86 L 58 142 L 74 70 L 90 128 L 98 104"
          fill="none"
          className="stroke-amber-400"
          strokeWidth="2"
          animate={{ pathLength: [0, 1], opacity: [0.4, 1] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
        />
      ) : (
        <path
          d="M 26 120 L 42 86 L 58 142 L 74 70 L 90 128 L 98 104"
          fill="none"
          className="stroke-amber-400/60"
          strokeWidth="2"
        />
      )}
      <Tag x={62} y={186} tone="warn">
        180 – 260 V
      </Tag>

      {/* What it should be */}
      <Box
        x={126}
        y={54}
        w={74}
        h={44}
        label="should be"
        sub="220 V"
        state={step === 1 ? "current" : "todo"}
      />
      {step === 1 && (
        <>
          <Wire from={[106, 104]} to={[126, 82]} state="current" />
          <Pulse path={[[106, 104], [126, 82]]} active duration={0.9} />
          <Tag x={163} y={114} tone="accent">
            compare
          </Tag>
        </>
      )}

      {/* The transformer taps it switches between */}
      <rect
        x="126"
        y="116"
        width="74"
        height="66"
        rx="6"
        className={step === 2 ? "fill-accent/15 stroke-accent" : "fill-surface stroke-line-strong"}
        strokeWidth="1.4"
      />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <line
            x1="134"
            y1={130 + i * 20}
            x2="178"
            y2={130 + i * 20}
            className={tap === i && step >= 2 ? "stroke-accent" : "stroke-line-strong"}
            strokeWidth="1.6"
          />
          <circle
            cx="186"
            cy={130 + i * 20}
            r="3.4"
            className={tap === i && step >= 2 ? "fill-accent" : "fill-line-strong"}
          />
        </g>
      ))}
      {/* The selector arm moving to the chosen tap */}
      <motion.line
        x1="196"
        y1="170"
        x2="186"
        y2={130 + tap * 20}
        className={step >= 2 ? "stroke-accent" : "stroke-line-strong"}
        strokeWidth="2.4"
        strokeLinecap="round"
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      />
      <Tag x={163} y={196} tone={step === 2 ? "accent" : "muted"}>
        switch tap
      </Tag>

      {/* Steady output */}
      <Wire from={[200, 150]} to={[246, 110]} state={step >= 2 ? "current" : "todo"} />
      <rect x="246" y="40" width="80" height="130" rx="6" className="fill-surface stroke-line-strong" strokeWidth="1.4" />
      <line x1="254" y1="104" x2="318" y2="104" className={step === 3 ? "stroke-accent" : "stroke-accent/50"} strokeWidth="2.4" />
      <Tag x={286} y={30} tone={step === 3 ? "accent" : "muted"}>
        to the PSU
      </Tag>
      <Tag x={286} y={186} tone={step === 3 ? "accent" : "muted"}>
        steady 220 V
      </Tag>
      <Pulse path={[[254, 104], [318, 104]]} active={step === 3} duration={1.1} />

      {/* No battery here — that is a UPS's job */}
      {step === 3 && (
        <>
          <Arrow x={338} y={104} state="current" />
          <Tag x={350} y={128} anchor="middle" tone="muted">
            no battery
          </Tag>
        </>
      )}
    </Scene>
  );
}
