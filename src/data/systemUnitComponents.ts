// Data describing the parts of a system unit (the computer case with everything inside)
// that can be explored in 3D. Each part is a clickable hotspot on the model.

// Describes one system unit part: which 3D mesh it belongs to, where it is, and the text about it.
export type SystemUnitPart = {
  id: string;
  number: number;
  name: string;
  meshName?: string;
  nodes: number[];
  offset?: [number, number, number];
  view?: [number, number, number];
  title: string;
  description: string;
  function: string;
  importance: string;
  facts: string[];
};

// The system unit part type is the same as the general part type (kept as a named alias for clarity).
export type SystemUnitComponent = SystemUnitPart;

// The full list of system unit parts, each with its own learning text.
export const SYSTEM_UNIT_PARTS: SystemUnitPart[] = [
  {
    id: "case",
    number: 1,
    name: "Case & Chassis",
    meshName: "Case",
    nodes: [1391],
    offset: [0, 1.6, 0.3],
    view: [0.5, 0.4, 1.0],
    title: "Case & Chassis",
    description:
      "The case is the frame that holds everything together. It keeps the parts in place, guides air through them, and keeps dust and knocks out.",
    function:
      "Holds the motherboard, graphics card, power supply, drives, and fans, and guides air past them.",
    importance:
      "The case decides what fits: board size, card length, cooler height, and how many fans.",
    facts: [
      "A mesh front gives the fans more air than a sealed glass one.",
      "Glass side panels look good but add weight and break easily.",
    ],
  },
  {
    id: "motherboard",
    number: 2,
    name: "Motherboard",
    meshName: "MotherBoard",
    nodes: [4],
    view: [0.25, 0.05, 0.97],
    title: "Motherboard",
    description:
      "The motherboard is the board everything plugs into. Power and data travel across it between the CPU, memory, graphics card, and drives.",
    function:
      "Connects every part and shares power and data between them.",
    importance:
      "Everything plugs in here, so the board decides which parts you can use.",
    facts: [
      "It sits on brass pillars so it never touches the metal case.",
      "One thick 24-pin plug powers the whole board.",
    ],
  },
  {
    id: "cpu",
    number: 3,
    name: "CPU & Water Block",
    meshName: "CPU",
    nodes: [1327, 2123],
    view: [0, 1, 0.35],
    title: "CPU & Water Block",
    description:
      "The CPU is the brain of the computer. Here it is capped by a water block — a copper plate that pulls heat straight off the chip into the cooling liquid.",
    function:
      "Runs every instruction, while the water block carries its heat into the liquid loop.",
    importance:
      "Without good cooling the CPU slows itself down, so the block is what keeps it at full speed.",
    facts: [
      "Water carries heat away better than air, so these builds run quieter.",
      "A busy CPU can give off over 200 W of heat — as much as a small heater.",
    ],
  },
  {
    id: "ram",
    number: 4,
    name: "RAM Modules",
    meshName: "RAM",
    nodes: [1975, 1962, 1949, 1936],
    view: [0.7, 0.7, 0.35],
    title: "RAM Modules",
    description:
      "RAM is the computer's short-term memory. These four sticks hold whatever the CPU is working on right now.",
    function:
      "Holds open apps and files so the CPU can reach them instantly.",
    importance:
      "Too little RAM and the computer falls back on slow storage, so everything stutters.",
    facts: [
      "Filling alternate slots lets two sticks work as a pair, which is faster.",
      "RAM forgets everything the moment the power goes off.",
    ],
  },
  {
    id: "m2-ssd",
    number: 5,
    name: "M.2 SSD",
    meshName: "M2",
    nodes: [1332],
    view: [0.25, 0.15, 0.95],
    title: "M.2 SSD",
    description:
      "The M.2 SSD is a small stick of storage that screws straight onto the motherboard. No cables, and it is the fastest storage here.",
    function:
      "Holds the system and the files you open most, wired straight to the board.",
    importance:
      "It sets how fast the PC starts and how quickly apps and files open.",
    facts: [
      "A fast one reads over 7 GB a second — a whole movie in about a second.",
      "They get hot, so many sit under a small metal cover.",
    ],
  },
  {
    id: "ssd",
    number: 6,
    name: "SATA SSD",
    meshName: "SSD",
    nodes: [1988],
    view: [0.35, 0.55, 0.95],
    title: "SATA SSD",
    description:
      "This 2.5-inch drive stores files on memory chips instead of a spinning disc. It sits in a bay and runs silently.",
    function:
      "Stores programs, games, and files, with nothing moving inside.",
    importance:
      "A good second drive: quiet, tough, and fast enough for games and media.",
    facts: [
      "About ten times faster than a spinning hard drive.",
      "With no moving parts it survives knocks that would kill a hard drive.",
    ],
  },
  {
    id: "gpu",
    number: 7,
    name: "Graphics Card",
    meshName: "RTX2080ti",
    nodes: [1532, 1537, 1849, 1878],
    view: [0.5, 0.35, 1.0],
    title: "Graphics Card",
    description:
      "The graphics card draws every picture you see. Thousands of small processors work at once, and the three fans keep them cool.",
    function:
      "Draws the graphics for the screen and handles video and AI work.",
    importance:
      "It makes the biggest difference for games and creative work, and it is the biggest part in the case.",
    facts: [
      "The fans stay off until the card warms up, so the PC is silent when idle.",
      "A big card can use more power than the rest of the computer together.",
    ],
  },
  {
    id: "radiator",
    number: 8,
    name: "Liquid Cooler Radiator",
    meshName: "Radiator",
    nodes: [1913, 1990, 2018, 2046],
    view: [0, 0.85, 0.6],
    title: "Liquid Cooler Radiator",
    description:
      "The radiator is where the cooling liquid drops its heat. Warm liquid passes through thin metal fins while fans blow air across them.",
    function:
      "Moves heat from the liquid into the air and out of the case.",
    importance:
      "Its size and fans decide how much heat the loop can shed, and how loud it is.",
    facts: [
      "A thicker radiator sheds more heat but needs stronger fans.",
      "It usually mounts at the top or the front of the case.",
    ],
  },
  {
    id: "pump",
    number: 9,
    name: "Pump & Reservoir",
    meshName: "Res_Pump",
    nodes: [2138, 2148, 2171],
    view: [-0.35, 0.3, 1.0],
    title: "Pump & Reservoir",
    description:
      "The pump is the heart of the liquid cooling loop. It pushes the coolant around, and the tank beside it holds spare liquid and lets trapped air escape.",
    function:
      "Keeps the coolant moving around the loop all the time.",
    importance:
      "If the pump stops, the liquid stops moving and the CPU overheats within seconds.",
    facts: [
      "The tank lets you see the liquid level at a glance.",
      "Pump speed often follows CPU temperature, so it stays quiet when idle.",
    ],
  },
  {
    id: "psu",
    number: 10,
    name: "Power Supply",
    meshName: "PSU",
    nodes: [2175],
    view: [0.65, 0.3, 0.95],
    title: "Power Supply",
    description:
      "The power supply turns wall power into the low, steady power the parts need. It sits in its own compartment at the bottom of the case.",
    function:
      "Converts wall power and feeds the board, graphics card, and drives.",
    importance:
      "A weak power supply causes restarts and shutdowns, and can damage other parts.",
    facts: [
      "A good one wastes under a tenth of the power it draws.",
      "Its fan stops at low load, so the PC is silent when idle.",
    ],
  },
];
