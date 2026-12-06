// Data describing the parts of a motherboard that can be explored in 3D.
// Each part is a clickable hotspot on the board (CPU socket, RAM slots, ports, etc.).

// Describes one motherboard part: which 3D mesh it belongs to, where it is, and the text about it.
export type MotherboardPart = {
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

// The motherboard part type is the same as the general part type (kept as a named alias for clarity).
export type MotherboardComponent = MotherboardPart;

// The full list of motherboard parts, each with its own learning text.
export const MOTHERBOARD_PARTS: MotherboardPart[] = [
  {
    id: "cpu-socket",
    number: 1,
    name: "CPU Socket",
    meshName: "CPU Socket",
    nodes: [36],
    view: [0, 1, 0.3],
    title: "CPU Socket",
    description:
      "The socket is the spot where the CPU sits. Its metal contacts link every pin on the chip to the board.",
    function:
      "Holds the CPU and carries thousands of connections between it and the rest of the board.",
    importance:
      "The socket decides which CPUs the board accepts. Wrong type or one bent pin, and the PC won't start.",
    facts: [
      "A modern socket has over 1,700 tiny contacts — one bent one can ruin the board.",
      "Intel puts the pins on the board; AMD puts them on the chip.",
    ],
  },
  {
    id: "ram-slots",
    number: 2,
    name: "RAM Slots",
    meshName: "RAM Slots",
    nodes: [7, 13],
    offset: [0, 0.45, 0.3],
    view: [0.9, 0.55, 0.3],
    title: "RAM Slots",
    description:
      "These long slots hold the memory sticks. Each one clicks into place, and most boards have two or four.",
    function:
      "Carries power and data between the CPU and the memory sticks.",
    importance:
      "The number of slots sets how much memory you can add later.",
    facts: [
      "Using matching slots lets two sticks work as a pair, which is much faster.",
      "A single stick skips a slot so it lines up with the board's wiring.",
    ],
  },
  {
    id: "pcie-x16",
    number: 3,
    name: "PCIe x16 Slot",
    meshName: "PCI-E",
    nodes: [9],
    view: [0, 0.5, -1],
    title: "PCIe x16 Slot",
    description:
      "This is the long slot the graphics card goes into. It is the fastest connection on the board.",
    function:
      "Connects the graphics card, and other add-in cards, straight to the CPU.",
    importance:
      "Graphics performance depends on it, and a damaged slot can stop the PC from starting.",
    facts: [
      "It can carry up to 128 GB of data every second.",
      "The slot is notched so a card only fits one way.",
    ],
  },
  {
    id: "m2-nvme",
    number: 4,
    name: "M.2 NVMe Slot",
    meshName: "M.2 NVMe Slot",
    nodes: [30],
    view: [0.45, 0.7, -0.75],
    title: "M.2 NVMe Slot",
    description:
      "The M.2 slot holds a storage stick flat against the board. It is the fastest place to put a drive.",
    function:
      "Holds M.2 drives and Wi-Fi cards, wired straight to the CPU.",
    importance:
      "This slot is why a modern PC starts in seconds.",
    facts: [
      "One M.2 drive can beat several older SSDs working together.",
      "The sticks get hot, so many slots sit under a metal cover.",
    ],
  },
  {
    id: "atx-power",
    number: 5,
    name: "24-pin ATX Power Connector",
    meshName: "24-pin ATX",
    nodes: [5],
    view: [1, 0.45, 0.2],
    title: "24-pin ATX Power Connector",
    description:
      "This thick 24-pin plug is the board's main power feed from the power supply.",
    function:
      "Brings power from the power supply into the whole board.",
    importance:
      "If it isn't pushed in fully the PC stays completely dead — no fans, no lights.",
    facts: [
      "One pin is shaped differently so the plug only fits one way.",
      "A worn plug here is a common cause of random no-power faults.",
    ],
  },
  {
    id: "sata",
    number: 6,
    name: "SATA Ports",
    meshName: "SATA_1-4",
    nodes: [190, 192, 194, 196],
    offset: [0, 0.55, 0.3],
    view: [0.7, 0.55, -0.6],
    title: "SATA Ports",
    description:
      "SATA ports connect hard drives and 2.5-inch SSDs with a thin cable.",
    function:
      "Carries data between the board and the drives sitting in the case's bays.",
    importance:
      "This is where most large, cheap storage still plugs in.",
    facts: [
      "SATA moves about 550 MB a second, which is plenty for a hard drive.",
      "The port is L-shaped so the cable can't go in backwards.",
    ],
  },
  {
    id: "cmos-battery",
    number: 7,
    name: "CMOS Battery",
    meshName: "CMOS",
    nodes: [19],
    view: [-0.9, 0.5, 0.3],
    title: "CMOS Battery",
    description:
      "This coin-sized battery keeps the board's settings and clock alive while the PC is unplugged.",
    function:
      "Powers the clock and the small memory that stores the board's settings.",
    importance:
      "When it dies the clock resets and the board forgets its settings.",
    facts: [
      "It is a CR2032 cell and usually lasts 5 to 10 years.",
      "Taking it out for 30 seconds is the classic way to reset a stuck board.",
    ],
  },
  {
    id: "chipset",
    number: 8,
    name: "Chipset",
    meshName: "Chipset",
    nodes: [311, 312, 313, 314, 315, 316],
    view: [0, 0.65, -0.75],
    title: "Chipset",
    description:
      "The chipset is the board's traffic controller. It handles USB, drives, sound, and network, and passes their data to the CPU.",
    function:
      "Manages the ports and drives, and routes their data to the CPU.",
    importance:
      "It decides how many USB, drive, and M.2 ports you get, and which extras are unlocked.",
    facts: [
      "It sits under its own metal cover because it gets warm.",
      "Pricier chipsets unlock more ports and faster connections.",
    ],
  },
  {
    id: "rear-io",
    number: 9,
    name: "Rear I/O Ports",
    meshName: "Rear I/O Panel",
    nodes: [325, 327, 329, 331, 333, 335, 337],
    offset: [0, 0.55, 0],
    view: [-1, 0.4, 0.15],
    title: "Rear I/O Ports",
    description:
      "The rear panel is the row of ports at the back of the board: USB, network, sound, and video.",
    function:
      "Brings the board's built-in connections out to the back of the PC.",
    importance:
      "These are the ports you plug into every day, so their number and speed matter.",
    facts: [
      "Back ports usually run at full speed; front ones often share it.",
      "Some boards have a special USB port for updating firmware.",
    ],
  },
];
