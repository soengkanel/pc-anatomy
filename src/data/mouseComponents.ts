// Data describing the parts of a mouse that can be explored in 3D.
// Each part is a clickable hotspot on the mouse (buttons, wheel, sensor, body, cable, etc.).

// Describes one mouse part: its 3D position on the model and the text about it.
export type MousePart = {
  id: string;
  number: number;
  name: string;
  position: [number, number, number];
  view?: [number, number, number];
  title: string;
  description: string;
  function: string;
  importance: string;
  facts: string[];
};

// The full list of mouse parts, each with its own learning text.
export const MOUSE_PARTS: MousePart[] = [
  {
    id: "left-button",
    number: 1,
    name: "Left Button",
    position: [-0.22, 0.1, -0.36],
    view: [-0.55, 0.35, 1.0],
    title: "Left Button",
    description:
      "The left button is the one you click for almost everything. A tiny switch underneath registers each press.",
    function:
      "Sends the main click: selecting, dragging, and most actions.",
    importance:
      "It is the most-pressed button in computing, so its switch decides how long the mouse lasts.",
    facts: [
      "The switches are rated for 50 to 80 million clicks.",
      "When they wear out you start getting double-clicks you didn't ask for.",
    ],
  },
  {
    id: "right-button",
    number: 2,
    name: "Right Button",
    position: [0.22, 0.1, -0.36],
    view: [0.55, 0.35, 1.0],
    title: "Right Button",
    description:
      "The right button opens menus and extra options. It uses the same kind of switch as the left one.",
    function:
      "Opens context menus and secondary actions.",
    importance:
      "Right-clicking is how you copy, paste, and manage almost anything.",
    facts: [
      "Its shape mirrors the left button, but the parts inside are the same.",
      "A touchpad can copy the gesture, but the button is faster.",
    ],
  },
  {
    id: "scroll-wheel",
    number: 3,
    name: "Scroll Wheel",
    position: [0, 0.13, -0.42],
    view: [0, 0.45, 1.0],
    title: "Scroll Wheel",
    description:
      "The wheel sits between the two buttons. Rolling it scrolls the page, and pressing it acts as a third button.",
    function:
      "Scrolls pages, and clicks as a middle button.",
    importance:
      "It is how you move down a long page without moving the cursor.",
    facts: [
      "Free-spinning wheels can fly through a hundred pages in one flick.",
      "Clicking the wheel usually opens a link in a new tab.",
    ],
  },
  {
    id: "dpi-button",
    number: 4,
    name: "DPI Button",
    position: [0, 0.15, -0.28],
    view: [0, 0.9, 0.6],
    title: "DPI Button",
    description:
      "This button, just behind the wheel, changes how far the cursor moves for the same hand movement.",
    function:
      "Switches the mouse between finer, slower movement and faster, broader movement.",
    importance:
      "Switching mid-task helps in games and in detailed design work.",
    facts: [
      "DPI means how many steps the cursor moves per inch of hand movement.",
      "Top sensors reach 26,000 DPI, but most people stay under 1,600.",
    ],
  },
  {
    id: "body",
    number: 5,
    name: "Body & Main Shell",
    position: [0, 0.16, -0.1],
    view: [0, 1.0, 0.35],
    title: "Body & Main Shell",
    description:
      "The shell is the outer body you rest your hand on. It holds the parts inside and shapes your grip.",
    function:
      "Houses the sensor, switches, and chip, and gives your hand a steady rest.",
    importance:
      "Shape decides comfort over long hours — a bad one leaves your wrist aching.",
    facts: [
      "People hold a mouse in three ways: palm, claw, and fingertip.",
      "Ultra-light mice use shells full of holes to save weight.",
    ],
  },
  {
    id: "sensor",
    number: 6,
    name: "Optical Sensor",
    position: [0, -0.16, -0.08],
    view: [0, -1.0, 0.45],
    title: "Optical Sensor",
    description:
      "Underneath, the sensor photographs the surface thousands of times a second and works out how far the mouse has moved.",
    function:
      "Reads surface movement and turns it into cursor movement.",
    importance:
      "A good sensor follows your hand exactly, with no jitter or drift.",
    facts: [
      "Fast sensors check their position 8,000 times a second.",
      "Shiny glass and plain white paper confuse cheap sensors.",
    ],
  },
  {
    id: "cable",
    number: 7,
    name: "Cable & Connection",
    position: [0, 0.02, 0.44],
    view: [0, 0.25, -1.0],
    title: "Cable & Connection",
    description:
      "The cable carries the mouse's signals and power to the computer. Wireless models use a small USB plug or Bluetooth instead.",
    function:
      "Sends clicks and movement to the computer, and powers the mouse.",
    importance:
      "A stiff cable drags on the desk; a failing one makes the cursor stutter.",
    facts: [
      "A wired mouse reports its position in about a millisecond.",
      "Soft, rope-like cables barely drag, which is why gamers prefer them.",
    ],
  },
];
