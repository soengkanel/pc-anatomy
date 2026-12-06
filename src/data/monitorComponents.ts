// Data describing the parts of a monitor that can be explored in 3D.
// Each part is a clickable hotspot on the model (screen, ports, buttons, stand, etc.).

// Describes one monitor part: which 3D mesh it belongs to, where it is, and the text about it.
export type MonitorPart = {
  id: string;
  number: number;
  name: string;
  meshName?: string;
  nodes: number[];
  offset?: [number, number, number];
  view?: [number, number, number];
  focusRadius?: number;
  title: string;
  description: string;
  function: string;
  importance: string;
  facts: string[];
};

// The full list of monitor parts, each with its own learning text.
export const MONITOR_PARTS: MonitorPart[] = [
  {
    id: "screen",
    number: 1,
    name: "Display Panel",
    meshName: "screen",
    nodes: [5],
    view: [0, 0, 1],
    title: "Display Panel",
    description:
      "The panel is the screen itself — millions of tiny dots that turn the graphics card's output into a picture.",
    function:
      "Refreshes millions of dots in step with the graphics card to show the picture.",
    importance:
      "Sharpness, colour, and how often it redraws decide how good the monitor feels.",
    facts: [
      "An IPS panel keeps colours true even when you look from the side.",
      "A 1440p screen has about 3.7 million dots.",
    ],
  },
  {
    id: "power-button",
    number: 2,
    name: "Power Button",
    meshName: "knop_1",
    nodes: [11],
    view: [0.9, -0.1, -0.5],
    focusRadius: 0.12,
    title: "Power Button",
    description:
      "This small button turns the monitor on and off. On this model it doubles as the menu stick.",
    function:
      "Switches the monitor between on and standby.",
    importance:
      "If it sticks or breaks the monitor may not wake up — a common fault.",
    facts: [
      "Many monitors combine the power switch with the menu stick to save space.",
      "Holding it down for a few seconds forces a full restart.",
    ],
  },
  {
    id: "osd-buttons",
    number: 3,
    name: "OSD / Menu Button",
    meshName: "knop001_2",
    nodes: [13],
    view: [0.9, -0.1, -0.5],
    focusRadius: 0.12,
    title: "OSD / Menu Button",
    description:
      "This button opens the monitor's own settings menu, where you set brightness, contrast, and which input to show.",
    function:
      "Opens and moves through the monitor's built-in menu.",
    importance:
      "It is how you switch inputs and fix a picture that looks too dim or washed out.",
    facts: [
      "The menu can show the current resolution and refresh rate.",
      "A stuck button can leave bits of the menu on screen.",
    ],
  },
  {
    id: "power-led",
    number: 4,
    name: "Power / Status LED",
    meshName: "Object_50",
    nodes: [50],
    view: [0, 0, 1],
    title: "Power / Status LED",
    description:
      "This small light shows the monitor's state: lit when on, amber when asleep, off when unplugged.",
    function:
      "Tells you at a glance whether the monitor is on, asleep, or off.",
    importance:
      "A wrong colour or a flicker is often the first sign of a power or cable problem.",
    facts: [
      "Amber or blinking usually means no picture is reaching the monitor.",
      "Most monitors let you switch the light off in the menu.",
    ],
  },
  {
    id: "ac-power-port",
    number: 5,
    name: "AC Power Port",
    meshName: "female_power_3",
    nodes: [17],
    view: [0.5, -0.15, -1],
    focusRadius: 0.15,
    title: "AC Power Port",
    description:
      "This is where the mains cable plugs in. Inside, the monitor turns that power into the low voltages the screen needs.",
    function:
      "Brings mains power into the monitor.",
    importance:
      "A loose or damaged plug here causes a screen that goes black at random.",
    facts: [
      "Never pull the cable out by the wire — the pins bend easily.",
      "Most desktop monitors use a figure-eight or kettle-style lead.",
    ],
  },
  {
    id: "audio-jack",
    number: 6,
    name: "Audio Jack",
    meshName: "audiojack_5",
    nodes: [22],
    view: [0.35, -0.1, -1],
    focusRadius: 0.15,
    title: "Audio Jack",
    description:
      "This 3.5 mm socket lets you plug headphones or speakers into the monitor. Sound arriving down the video cable comes out here.",
    function:
      "Sends the monitor's sound out to headphones or speakers.",
    importance:
      "It saves running a separate audio cable back to the PC.",
    facts: [
      "Not every monitor passes sound through — it depends on the model.",
      "The monitor's own volume control usually sets this output.",
    ],
  },
  {
    id: "hdmi-1",
    number: 7,
    name: "HDMI Port 1",
    meshName: "hdmi_6",
    nodes: [24],
    view: [0.2, -0.1, -1],
    focusRadius: 0.15,
    title: "HDMI Port 1",
    description:
      "HDMI carries both picture and sound down one cable. This port connects your PC, console, or laptop.",
    function:
      "Carries picture and sound from a device to the screen.",
    importance:
      "It is the most common connection, so a damaged port means no picture from that device.",
    facts: [
      "Newer HDMI handles 4K at 120 frames a second; older versions stop at 60.",
      "The plug is shaped so it only fits one way.",
    ],
  },
  {
    id: "hdmi-2",
    number: 8,
    name: "HDMI Port 2",
    meshName: "hdmi001_7",
    nodes: [27],
    view: [0.2, -0.1, -1],
    focusRadius: 0.15,
    title: "HDMI Port 2",
    description:
      "A second HDMI input lets the monitor hold two devices at once — swap between your PC and a console without unplugging anything.",
    function:
      "Adds a second picture-and-sound input.",
    importance:
      "More inputs mean one monitor can be shared between devices.",
    facts: [
      "Most monitors let you rename inputs, like “PC” or “Console”.",
      "The monitor usually finds the input with a live picture on its own.",
    ],
  },
  {
    id: "hdmi-3",
    number: 9,
    name: "HDMI Port 3",
    meshName: "hdmi002_8",
    nodes: [30],
    view: [0.2, -0.1, -1],
    focusRadius: 0.15,
    title: "HDMI Port 3",
    description:
      "A third HDMI input adds more room still — a work PC, a console, and a media box can all stay plugged in.",
    function:
      "Adds a third picture-and-sound input.",
    importance:
      "With three inputs you never have to swap cables.",
    facts: [
      "Switching inputs can happen automatically when a device turns on.",
      "Lots of inputs is more common on office monitors than gaming ones.",
    ],
  },
  {
    id: "stand",
    number: 10,
    name: "Stand & Base",
    meshName: "voetonder_13",
    nodes: [36, 40],
    view: [0, 0.35, 1],
    title: "Stand & Base",
    description:
      "The stand holds the screen up and lets you set its height and tilt. The wide base keeps it steady.",
    function:
      "Holds the screen securely and lets you position it comfortably.",
    importance:
      "A good, adjustable stand saves your neck and eyes; a wobbly base can let the monitor fall.",
    facts: [
      "The comfortable height puts the top of the screen at eye level.",
      "Most monitors can go on a wall or arm mount instead of the base.",
    ],
  },
];
