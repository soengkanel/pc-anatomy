"use client";

// "How it works" scenes for the three things a person actually touches and
// looks at: the keyboard, the mouse, and the screen.

import { motion } from "framer-motion";
import {
  Arrow,
  Box,
  Breathe,
  Pulse,
  Scene,
  Tag,
  Wire,
  stageState,
  useStill,
} from "./kit";

type SceneProps = { step: number };

/* ── Keyboard: a position, not a letter ── */
export function KeyboardScene({ step }: SceneProps) {
  const still = useStill();
  const cols = 6;
  const rows = 3;
  // The key being pressed sits at row 1, column 3.
  const pressRow = 1;
  const pressCol = 3;
  const keyX = (c: number) => 36 + c * 34;
  const keyY = (r: number) => 54 + r * 34;

  return (
    <Scene caption="The keyboard reports which crossing closed — the letter is decided later.">
      {/* The grid of rows and columns under the keys */}
      {Array.from({ length: rows }).map((_, r) => (
        <line
          key={`r${r}`}
          x1="28"
          y1={keyY(r) + 12}
          x2="236"
          y2={keyY(r) + 12}
          className={
            step === 1 || (step >= 2 && r === pressRow)
              ? "stroke-accent/70"
              : "stroke-line-strong"
          }
          strokeWidth="1.2"
        />
      ))}
      {Array.from({ length: cols }).map((_, c) => (
        <line
          key={`c${c}`}
          x1={keyX(c) + 12}
          y1="46"
          x2={keyX(c) + 12}
          y2="156"
          className={
            step === 1 || (step >= 2 && c === pressCol)
              ? "stroke-accent/70"
              : "stroke-line-strong"
          }
          strokeWidth="1.2"
        />
      ))}

      {/* The keys themselves */}
      {Array.from({ length: rows * cols }).map((_, i) => {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const pressed = r === pressRow && c === pressCol;
        return (
          <rect
            key={i}
            x={keyX(c)}
            y={keyY(r) + (pressed && step >= 0 ? 2 : 0)}
            width="24"
            height="24"
            rx="4"
            className={
              pressed && step >= 0
                ? "fill-accent/30 stroke-accent"
                : "fill-surface stroke-line-strong"
            }
            strokeWidth="1.2"
          />
        );
      })}

      {/* The contact closing at one crossing */}
      {step === 0 && (
        <>
          <Arrow x={keyX(pressCol) + 12} y={keyY(pressRow) - 14} dir="down" state="current" />
          <Breathe active={!still} duration={1.2}>
            <circle cx={keyX(pressCol) + 12} cy={keyY(pressRow) + 12} r="16" className="fill-accent/30" />
          </Breathe>
          <Tag x={keyX(pressCol) + 12} y={34} tone="accent">
            one contact closes
          </Tag>
        </>
      )}

      {/* The chip sweeping every row and column, hundreds of times a second */}
      {step === 1 && !still && (
        <motion.line
          x1="28"
          y1="66"
          x2="236"
          y2="66"
          className="stroke-accent"
          strokeWidth="2"
          animate={{ y1: [66, 134, 66], y2: [66, 134, 66] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
        />
      )}
      {step === 1 && <Tag x={132} y={34} tone="accent">scanning every row and column</Tag>}

      {/* The code going out */}
      <Wire from={[246, 100]} to={[282, 100]} state={stageState(2, step)} />
      <Box
        x={282}
        y={62}
        w={96}
        h={40}
        label={step >= 2 ? "key 0x17" : "code"}
        sub={step >= 2 ? "down" : undefined}
        state={step === 2 ? "current" : "todo"}
      />
      <Pulse path={[[246, 100], [282, 82]]} active={step === 2} duration={0.9} />

      {/* The operating system turning that position into a character */}
      <Wire from={[330, 102]} to={[330, 130]} state={stageState(3, step)} />
      <Box
        x={282}
        y={130}
        w={96}
        h={44}
        label={step === 3 ? "A" : "layout"}
        state={step === 3 ? "current" : "todo"}
      />
      <Pulse path={[[330, 102], [330, 130]]} active={step === 3} duration={0.8} />
      {step === 3 && (
        <Tag x={330} y={190} tone="accent">
          change the layout, get a different letter
        </Tag>
      )}
    </Scene>
  );
}

/* ── Mouse: it never knows where it is, only how far it moved ── */
export function MouseScene({ step }: SceneProps) {
  const still = useStill();
  // The speckle pattern the sensor photographs, shifted between frames.
  const speckles = [
    [14, 18],
    [32, 40],
    [52, 14],
    [26, 58],
    [60, 50],
    [44, 30],
  ];

  return (
    <Scene caption="Two photographs of the desk, compared — the shift is the movement.">
      {/* Underside of the mouse, lighting the desk */}
      <path
        d="M 20 40 q 30 -24 60 0 l 0 54 q -30 18 -60 0 Z"
        className="fill-surface stroke-line-strong"
        strokeWidth="1.4"
      />
      <circle
        cx="50"
        cy="86"
        r="7"
        className={step >= 0 ? "fill-accent" : "fill-line-strong"}
      />
      {step === 0 && (
        <Breathe active={!still} duration={1.4}>
          <path d="M 50 90 L 26 140 L 74 140 Z" className="fill-accent/30" />
        </Breathe>
      )}
      <Tag x={50} y={160} tone={step === 0 ? "accent" : "muted"}>
        LED lights the desk
      </Tag>

      {/* The two frames the chip compares */}
      {[0, 1].map((f) => {
        const lit = step >= 1;
        const x = 118 + f * 92;
        return (
          <g key={f}>
            <rect
              x={x}
              y="40"
              width="78"
              height="78"
              rx="6"
              className={
                step === 2 && f === 1
                  ? "fill-accent/15 stroke-accent"
                  : lit
                    ? "fill-surface stroke-accent/50"
                    : "fill-surface stroke-line-strong"
              }
              strokeWidth="1.4"
            />
            {speckles.map(([sx, sy], i) => (
              <circle
                key={i}
                // The second frame is the same desk, a few pixels along.
                cx={x + sx + (f === 1 ? 9 : 0)}
                cy={46 + sy + (f === 1 ? -5 : 0)}
                r="2.6"
                className={lit ? "fill-muted" : "fill-line-strong"}
              />
            ))}
            <Tag x={x + 39} y={132} tone={lit ? "accent" : "muted"}>
              {f === 0 ? "frame 1" : "frame 2"}
            </Tag>
          </g>
        );
      })}
      {step === 1 && (
        <Tag x={200} y={30} tone="accent">
          thousands of photographs a second
        </Tag>
      )}

      {/* The shift between them */}
      {step === 2 && (
        <>
          <line x1="196" y1="80" x2="210" y2="80" className="stroke-accent" strokeWidth="1.6" strokeDasharray="3 3" />
          <Arrow x={214} y={80} state="current" />
          <Breathe active={!still} duration={1.2}>
            <line x1="228" y1="94" x2="258" y2="76" className="stroke-accent" strokeWidth="2.4" />
            <circle cx="258" cy="76" r="4" className="fill-accent" />
          </Breathe>
          <Tag x={200} y={30} tone="accent">
            the pattern moved — by this much
          </Tag>
        </>
      )}

      {/* And the cursor moves by the matching amount */}
      <rect
        x="302"
        y="52"
        width="86"
        height="64"
        rx="5"
        className={step === 3 ? "fill-accent/10 stroke-accent" : "fill-surface stroke-line-strong"}
        strokeWidth="1.4"
      />
      {step === 3 && !still ? (
        <motion.path
          d="M 0 0 L 0 12 L 3 9 L 6 15 L 8 14 L 5 8 L 9 8 Z"
          className="fill-foreground"
          animate={{ x: [318, 360, 318], y: [66, 92, 66] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        />
      ) : (
        <path
          d="M 0 0 L 0 12 L 3 9 L 6 15 L 8 14 L 5 8 L 9 8 Z"
          transform="translate(330 72)"
          className="fill-muted-2"
        />
      )}
      <Tag x={345} y={132} tone={step === 3 ? "accent" : "muted"}>
        cursor moves the same
      </Tag>

      {step === 3 && (
        <Tag x={200} y={190} tone="muted">
          no pattern to compare — glass — and it thinks it never moved
        </Tag>
      )}
    </Scene>
  );
}

/* ── Monitor: stills, replaced fast enough to look like movement ── */
export function MonitorScene({ step }: SceneProps) {
  const still = useStill();
  const cols = 9;
  const rows = 6;

  return (
    <Scene caption="Nothing on screen moves — each picture is still, and replaced.">
      <Box x={8} y={78} w={66} h={56} label="GPU" state={stageState(0, step)} />

      {/* One frame arriving down the cable */}
      <Wire from={[74, 106]} to={[122, 106]} state={stageState(0, step)} />
      <Pulse path={[[74, 106], [122, 106]]} active={step === 0} duration={0.8} />

      {/* The panel */}
      <rect
        x="122"
        y="34"
        width="186"
        height="144"
        rx="7"
        className="fill-surface stroke-line-strong"
        strokeWidth="1.4"
      />
      {Array.from({ length: cols * rows }).map((_, i) => {
        const x = 132 + (i % cols) * 20;
        const y = 44 + Math.floor(i / cols) * 22;
        // A simple shape in the picture, so a "frame" is recognisable.
        const inShape =
          Math.abs((i % cols) - 4) + Math.abs(Math.floor(i / cols) - 2.5) < 3.2;
        const lit = step >= 1 && inShape;
        return (
          <rect
            key={i}
            x={x}
            y={y}
            width="16"
            height="18"
            rx="2"
            className={
              lit ? "fill-accent/60 stroke-accent/70" : "fill-surface-2 stroke-line-strong"
            }
            strokeWidth="0.8"
          />
        );
      })}

      {/* Each pixel is really three coloured parts */}
      {step === 1 && (
        <g>
          <rect x="132" y="186" width="6" height="16" className="fill-red-400/80" />
          <rect x="139" y="186" width="6" height="16" className="fill-green-400/80" />
          <rect x="146" y="186" width="6" height="16" className="fill-sky-400/80" />
          <Tag x={200} y={198} anchor="start" tone="accent">
            each dot: red + green + blue
          </Tag>
        </g>
      )}

      {/* Holding the picture still */}
      {step === 2 && (
        <>
          <Tag x={215} y={26} tone="accent">
            held for a few thousandths of a second
          </Tag>
          <Breathe active={!still} duration={2.2} from={0.25} to={0.5}>
            <rect x="122" y="34" width="186" height="144" rx="7" className="fill-accent/15" />
          </Breathe>
        </>
      )}

      {/* Replaced, over and over */}
      {step === 3 && (
        <>
          {!still && (
            <motion.rect
              x="122"
              y="34"
              width="186"
              height="144"
              rx="7"
              className="fill-accent/25"
              animate={{ opacity: [0, 0.9, 0] }}
              transition={{ duration: 0.42, repeat: Infinity, ease: "easeInOut" }}
            />
          )}
          <Tag x={215} y={26} tone="accent">
            next frame · 60 to 144 times a second
          </Tag>
        </>
      )}

      {/* The queue of frames still to come */}
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={324 + i * 8}
          y={60 + i * 6}
          width="58"
          height="86"
          rx="5"
          className={
            step === 3 ? "fill-surface-2 stroke-accent/50" : "fill-surface-2 stroke-line-strong"
          }
          strokeWidth="1.2"
        />
      ))}
      <Tag x={356} y={166} tone={step === 3 ? "accent" : "muted"}>
        next frames
      </Tag>
    </Scene>
  );
}
