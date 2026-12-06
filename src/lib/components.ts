// This file contains all the information about the computer components shown in the app:
// the 3D models to display, the text for each part, specs, common problems, and more.

// A single row in a component's spec list (e.g. "Speed" -> "3.7 – 5.2 GHz").
export type SpecRow = { label: string; value: string };

// The shape of all the data stored for one component (CPU, GPU, RAM, etc.).
export type ComponentInfo = {
  id: string;
  index: string;
  name: string;
  tagline: string;
  short: string;
  icon: string;
  overview: {
    description: string;
    realWorld: string;
    fact: string;
  };
  specs: SpecRow[];
  functions: string[];
  issues: string[];
  // Why the component matters and when a student would need to think about it
  // (e.g. buying, upgrading, or spec'ing a build). Displayed in the "Why & When"
  // tab of the detail panel.
  whyWhen: {
    why: string;
    when: string[];
  };
  focus: {
    at: [number, number, number];
    from: [number, number, number];
  };
  model?: string;
  credits?: string;
};

// The 3D model file used for the System Unit, and the model used when no other model exists.
export const SYSTEM_UNIT_MODEL = "/models/system_unit_update.glb";
export const FALLBACK_MODEL = SYSTEM_UNIT_MODEL;

// The full list of components that can be explored in the app.
export const COMPONENTS: ComponentInfo[] = [
  // --- PC Case (the computer case / system unit) ---
  {
    id: "pc-case",
    index: "01",
    name: "PC Case",
    tagline: "The Case That Holds It All",
    short: "The box that holds, cools, and protects every part.",
    icon: "Box",
    overview: {
      description:
        "The case is the box that holds every part of the computer. It keeps them in place, lets air flow through to cool them, and protects them from dust and knocks.",
      realWorld:
        "A mesh front lets the fans breathe. The case size decides how big a graphics card and how many drives will fit.",
      fact:
        "Air should move one way only: cool air in at the front, hot air out at the back and top.",
    },
    specs: [
      { label: "Form Factor", value: "Mid-Tower" },
      { label: "Motherboard Support", value: "ATX / mATX / ITX" },
      { label: "GPU Clearance", value: "360 mm" },
      { label: "Fan Mounts", value: "Up to 6× 120 mm" },
      { label: "Drive Bays", value: "2× 3.5\" + 3× 2.5\"" },
    ],
    functions: [
      "Holds the motherboard, power supply, drives, and fans.",
      "Guides cool air in and hot air out.",
      "Hides cables so air can move freely.",
      "Shields the parts from dust and damage.",
    ],
    issues: [
      "A closed front panel starves the fans of air.",
      "Clogged dust filters block airflow.",
      "A wrong screw mount can short the motherboard.",
      "Big graphics cards or coolers don't fit.",
    ],
    whyWhen: {
      why:
        "The case is the skeleton and shield of the whole PC. Without it every part would sit exposed to dust, static, and knocks — and there would be nothing to mount the motherboard, drives, and fans together in one airflow path.",
      when: [
        "Building a new PC from parts.",
        "Upgrading to a bigger motherboard (ATX) or a longer GPU that doesn't fit the old case.",
        "You want a quieter build or better airflow for a hot CPU/GPU.",
        "The current case has no room for extra drives, fans, or a radiator.",
      ],
    },
    focus: { at: [0, 0, 0], from: [0, 0.45, 3.4] },
    model: SYSTEM_UNIT_MODEL,
    credits:
      "\"Dream Computer Setup\" (https://skfb.ly/6QW96) by Daniel Cardona is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).",
  },
  // --- CPU (Central Processing Unit) ---
  {
    id: "cpu",
    index: "02",
    name: "CPU",
    tagline: "Central Processing Unit",
    short: "The brain — runs the instructions behind every task.",
    icon: "Cpu",
    overview: {
      description:
        "The CPU is the brain of the computer. It reads instructions and does the calculations that make everything else happen.",
      realWorld:
        "When you press a key or open an app, the CPU works out what happens next — in millionths of a second.",
      fact:
        "A modern CPU packs over 8 billion tiny switches onto a chip smaller than a stamp. The first one, in 1971, had 2,300.",
    },
    specs: [
      { label: "Socket", value: "LGA 1700 / AM5" },
      { label: "Cores", value: "8" },
      { label: "Threads", value: "16" },
      { label: "Clock Speed", value: "3.7 – 5.2 GHz" },
      { label: "Cache", value: "24 MB L3" },
    ],
    functions: [
      "Runs the instructions that programs are made of.",
      "Does the maths and logic behind every task.",
      "Moves data between memory, storage, and devices.",
      "Splits work across its cores to run many apps at once.",
    ],
    issues: [
      "Gets too hot without a good cooler.",
      "Bent socket pins stop the PC from starting.",
      "Old, dried thermal paste traps heat.",
      "Pushing it too hard for years wears the chip out.",
    ],
    whyWhen: {
      why:
        "The CPU decides how fast every task on the computer runs. Every keystroke, click, calculation, and app instruction flows through it — a slow CPU means the whole PC feels sluggish no matter what other parts are upgraded.",
      when: [
        "Apps take a long time to open, compile, or export.",
        "You want higher FPS in CPU-bound games (strategy, simulation, MMO).",
        "You do video editing, 3D rendering, or run virtual machines.",
        "The motherboard supports a much newer CPU generation.",
      ],
    },
    focus: { at: [-0.16, 0.3, -0.3], from: [-0.45, 0.55, 1.0] },
    model: "/models/cpu.glb",
    credits:
      "\"CPU Ryzen 5 3600\" (https://skfb.ly/on9Ao) by Fochdog is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).",
  },
  // --- Motherboard ---
  {
    id: "motherboard",
    index: "03",
    name: "Motherboard",
    tagline: "The Board Everything Plugs Into",
    short: "The board that connects every part into one computer.",
    icon: "CircuitBoard",
    overview: {
      description:
        "The motherboard is the big board everything plugs into. Power and data travel through it, so it ties every part into one working computer.",
      realWorld:
        "It decides which CPU, memory, and drives you can use — so it also decides how far you can upgrade later.",
      fact:
        "A motherboard stacks ten or more layers of copper wiring, arranged so signals all arrive at the same moment.",
    },
    specs: [
      { label: "Form Factor", value: "ATX / mATX / ITX" },
      { label: "CPU Socket", value: "LGA 1700 / AM5" },
      { label: "Chipset", value: "Z790 / B650" },
      { label: "RAM Slots", value: "4 × DDR5" },
      { label: "Expansion Slots", value: "PCIe 5.0 ×16" },
    ],
    functions: [
      "Connects the CPU, memory, graphics card, and drives.",
      "Shares power from the power supply to every part.",
      "Holds the slots and ports you plug things into.",
      "Starts the PC and checks the parts are working.",
    ],
    issues: [
      "A failed firmware update stops it starting.",
      "Bent pins in the CPU socket.",
      "Swollen or burnt parts on cheap boards.",
      "Mounted wrong, it can short out.",
    ],
    whyWhen: {
      why:
        "The motherboard is the highway system that connects the CPU, RAM, GPU, storage, and every port. It also decides which CPUs will fit, how fast the RAM can run, and how many drives and expansion cards can be installed.",
      when: [
        "Upgrading to a new CPU generation with a different socket.",
        "You need more M.2 slots, USB-C ports, or PCIe lanes.",
        "The current board doesn't support the RAM speed or Wi-Fi standard you want.",
        "Building a new PC — pick the motherboard first; everything else plugs into it.",
      ],
    },
    focus: { at: [0.0, 0.15, -0.15], from: [0.0, 0.7, 1.15] },
    model: "/models/motherboard.glb",
    credits:
      "\"PC motherboard ASUS Prime H510M-K\" (https://skfb.ly/oFrRt) by zhigulinsky is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).",
  },
  // --- RAM (working memory) ---
  {
    id: "ram",
    index: "04",
    name: "RAM",
    tagline: "Random Access Memory",
    short: "Fast short-term memory for whatever you're working on now.",
    icon: "MemoryStick",
    overview: {
      description:
        "RAM is the computer's short-term memory. It holds whatever you are working on right now so the CPU can reach it instantly.",
      realWorld:
        "The document you're typing lives in RAM until you save it. More RAM means more tabs and apps open at once without slowing down.",
      fact:
        "RAM forgets everything the moment power is cut — that's why unsaved work disappears in a blackout.",
    },
    specs: [
      { label: "Type", value: "DDR5" },
      { label: "Capacity", value: "16 – 32 GB" },
      { label: "Speed", value: "5600 MT/s" },
      { label: "Latency", value: "CL36" },
      { label: "Channels", value: "Dual" },
    ],
    functions: [
      "Holds open apps and files for instant access.",
      "Keeps the CPU fed so it never waits on storage.",
      "Lets you run many programs at the same time.",
      "Shares memory with built-in graphics.",
    ],
    issues: [
      "Not pushed in fully, so the PC won't start.",
      "Mixing different sticks makes them all run slower.",
      "A faulty stick causes random crashes.",
      "Dust or dirt on the gold contacts.",
    ],
    whyWhen: {
      why:
        "RAM is where the CPU keeps everything it is actively working on. Not enough of it and the PC has to swap to slow storage — apps freeze, tabs reload, and games stutter. Faster RAM also lifts CPU performance in gaming.",
      when: [
        "Chrome tabs constantly reload or the system feels laggy under load.",
        "You run VMs, big spreadsheets, Photoshop/video editors, or modern AAA games.",
        "Task Manager shows memory usage above ~80% while working.",
        "You want more single-thread performance in games (esp. on AMD Ryzen).",
      ],
    },
    focus: { at: [0.22, 0.28, -0.05], from: [0.85, 0.45, 0.55] },
    model: "/models/ram.glb",
    credits:
      "\"[RAM DDR4] G.Skill Trident Z NEO\" (https://skfb.ly/6WOrn) by Zon Digital is licensed under CC Attribution-NonCommercial-NoDerivs (http://creativecommons.org/licenses/by-nc-nd/4.0/).",
  },
  // --- GPU (graphics card) ---
  {
    id: "gpu",
    index: "05",
    name: "GPU",
    tagline: "Graphics Processing Unit",
    short: "Draws everything on screen, and powers video and AI work.",
    icon: "Layers",
    overview: {
      description:
        "The graphics card draws everything you see on screen. It does thousands of small calculations at the same time, which also makes it good at video and AI work.",
      realWorld:
        "Games, video editing, and AI tools all lean on the graphics card. For those jobs it matters more than the CPU.",
      fact:
        "A top graphics card has over 16,000 small processors working side by side. A CPU has about eight.",
    },
    specs: [
      { label: "VRAM", value: "16 GB" },
      { label: "Memory Type", value: "GDDR6X" },
      { label: "Compute Cores", value: "16,384" },
      { label: "Boost Clock", value: "2.6 GHz" },
      { label: "Power Draw", value: "320 W" },
    ],
    functions: [
      "Draws games, video, and the desktop on screen.",
      "Runs AI and other heavy parallel maths.",
      "Speeds up video playback and exporting.",
      "Drives several monitors at once.",
    ],
    issues: [
      "Overheats when dust blocks the fans.",
      "Heavy cards sag and strain their slot.",
      "A loose power cable causes sudden shutdowns.",
      "Bad drivers cause crashes or strange visuals.",
    ],
    whyWhen: {
      why:
        "The GPU turns numbers into the pixels you see on screen and does the parallel math for AI and video encoding. For gaming, 3D, ML, or heavy video work it usually matters more than the CPU.",
      when: [
        "You want to play modern games at higher settings or higher FPS.",
        "You do 3D modeling, video editing, or run AI/ML workloads.",
        "You drive multiple monitors or a high-refresh / 4K display.",
        "The current card is 2+ generations old and struggles with new titles.",
      ],
    },
    focus: { at: [0.0, -0.18, -0.18], from: [0.5, 0.05, 1.0] },
    model: "/models/gpu.glb",
    credits:
      "\"MSI GeForce RTX 3080 Gaming X Trio | Now Free!\" (https://skfb.ly/ow8HY) by M E U is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).",
  },
  // --- SSD (SATA solid state drive) ---
  {
    id: "ssd",
    index: "06",
    name: "SSD",
    tagline: "2.5\" SATA Solid State Drive",
    short: "Fast, silent storage that plugs in like an old hard drive.",
    icon: "HardDrive",
    overview: {
      description:
        "An SSD stores your files on memory chips instead of a spinning disc. Nothing moves inside, so it starts up and opens files almost instantly.",
      realWorld:
        "The 2.5-inch SSD is the easiest upgrade for an older PC or laptop. It uses the same cable as a hard drive but feels far faster.",
      fact:
        "An SSD is about ten times faster than a spinning hard drive, and silent, because nothing inside it moves.",
    },
    specs: [
      { label: "Interface", value: "SATA III" },
      { label: "Form Factor", value: "2.5 inch" },
      { label: "Capacity", value: "1 TB" },
      { label: "Read Speed", value: "550 MB/s" },
      { label: "Write Speed", value: "520 MB/s" },
    ],
    functions: [
      "Keeps the system, apps, and files when the power is off.",
      "Opens files and programs almost instantly.",
      "Makes an old PC feel new in one swap.",
      "Runs silently and survives bumps.",
    ],
    issues: [
      "Buggy firmware makes the drive disappear.",
      "Slows down over time if upkeep is switched off.",
      "The older cable caps how fast it can go.",
      "Cheap drives wear out after heavy writing.",
    ],
    whyWhen: {
      why:
        "A SATA SSD makes the whole computer feel modern — boot times, app launches, and file access are 5–10× faster than a spinning hard drive, plus it's silent and shock-resistant.",
      when: [
        "You still boot from a mechanical HDD.",
        "You need more room for the OS, apps, or a growing game library.",
        "You're upgrading an older PC whose motherboard has no M.2 slot.",
        "You want a durable drive for a laptop or a PC that travels.",
      ],
    },
    focus: { at: [-0.24, -0.28, 0.42], from: [-0.8, -0.3, 1.05] },
    model: "/models/ssd_solid_state_drive.glb",
    credits:
      "\"(SSD) Solid State Drive\" (https://skfb.ly/otSKU) by MarkCP is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).",
  },
  // --- M.2 SSD (NVMe solid state drive) ---
  {
    id: "m2-ssd",
    index: "07",
    name: "M.2 SSD",
    tagline: "NVMe Solid State Drive",
    short: "A tiny storage stick that screws onto the motherboard.",
    icon: "MemoryStick",
    overview: {
      description:
        "An M.2 SSD is a small stick of storage that screws straight onto the motherboard. No cables, and it is the fastest storage a normal PC can use.",
      realWorld:
        "This is why modern PCs start in seconds. It is the best home for the system and your biggest games.",
      fact:
        "A fast M.2 drive reads over 7 GB every second — a whole 4K movie in about a second.",
    },
    specs: [
      { label: "Interface", value: "PCIe 4.0 NVMe" },
      { label: "Form Factor", value: "M.2 2280" },
      { label: "Capacity", value: "1 TB" },
      { label: "Read Speed", value: "7,000 MB/s" },
      { label: "Write Speed", value: "5,000 MB/s" },
    ],
    functions: [
      "Holds the system so the PC starts in seconds.",
      "Loads big games and video projects fast.",
      "Connects straight to the motherboard, no cables.",
      "Sits flat on the board under one screw.",
    ],
    issues: [
      "Slows itself down when it gets too hot.",
      "The wrong type of stick won't fit the slot.",
      "On some boards it shares speed with the graphics card.",
      "Buggy firmware makes the drive disappear.",
    ],
    whyWhen: {
      why:
        "An M.2 NVMe SSD is the fastest common storage — up to 25× quicker than a SATA SSD. It plugs straight into the motherboard so there are no cables, and it's the best home for the OS and games with huge worlds.",
      when: [
        "Loading massive game maps, video projects, or CAD assemblies.",
        "Building a clean, cable-free PC.",
        "Boot and app-launch speed is your top priority.",
        "The motherboard has an unused M.2 slot doing nothing.",
      ],
    },
    focus: { at: [0, 0.1, 0], from: [0, 0.4, 0.9] },
    model: "/models/m.2.glb",
    credits:
      "\"M.2 SSD (Free)\" (https://skfb.ly/pJZv8) by PolyDavid is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).",
  },
  // --- HDD (hard disk drive) ---
  {
    id: "hdd",
    index: "08",
    name: "HDD",
    tagline: "Hard Disk Drive",
    short: "Cheap, high-capacity storage on spinning discs.",
    icon: "Disc3",
    overview: {
      description:
        "A hard drive stores data on spinning magnetic discs. It is slower than an SSD, but far cheaper for large amounts of data.",
      realWorld:
        "Hard drives are for the things you keep but rarely open: movies, photo libraries, and backups.",
      fact:
        "The discs spin 7,200 times a minute while the reading arm floats above them, closer than a speck of dust.",
    },
    specs: [
      { label: "Interface", value: "SATA III" },
      { label: "Form Factor", value: "3.5 inch" },
      { label: "Capacity", value: "4 TB" },
      { label: "Speed", value: "7,200 RPM" },
      { label: "Cache", value: "256 MB" },
    ],
    functions: [
      "Stores huge amounts of data cheaply.",
      "Keeps files when the power is off.",
      "Holds backups and archives.",
      "Works as a second drive beside an SSD.",
    ],
    issues: [
      "A knock while it spins can destroy the discs.",
      "Moving parts wear out over the years.",
      "Damaged spots appear as the drive ages.",
      "Vibration from other drives slows it down.",
    ],
    whyWhen: {
      why:
        "The HDD is the cheapest way to store a lot of data. It's slow, but for movies, backups, and archives that you rarely open, it costs a fraction of an SSD per terabyte.",
      when: [
        "Bulk media storage — movies, music, photo libraries, recordings.",
        "System backups, NAS drives, or archive volumes.",
        "Budget builds where every dollar matters.",
        "Secondary drive so the SSD stays free for the OS and games.",
      ],
    },
    focus: { at: [-0.24, -0.28, 0.42], from: [-0.9, -0.25, 1.0] },
    model: "/models/hdd.glb",
    credits:
      "\"WD Green 1TB Hard Disk HDD\" (https://skfb.ly/oESOn) by MajdyModels is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).",
  },
  // --- PSU (power supply unit) ---
  {
    id: "power-supply",
    index: "09",
    name: "PSU",
    tagline: "Power Supply Unit",
    short: "Turns wall power into the steady power the parts need.",
    icon: "Zap",
    overview: {
      description:
        "The power supply turns the high voltage from the wall socket into the low, steady power that the parts inside need.",
      realWorld:
        "A good one stays steady when a graphics card suddenly demands much more power. A cheap one can fail and take other parts with it.",
      fact:
        "A good power supply wastes under a tenth of the power it draws. A bad one turns far more of it into heat.",
    },
    specs: [
      { label: "Wattage", value: "850 W" },
      { label: "Efficiency", value: "80+ Gold" },
      { label: "Modularity", value: "Fully Modular" },
      { label: "Rails", value: "Single +12V" },
      { label: "Form Factor", value: "ATX" },
    ],
    functions: [
      "Converts wall power into the voltages parts need.",
      "Cuts out to protect the parts if something goes wrong.",
      "Holds power steady when demand jumps.",
      "Keeps a trickle of power running while the PC is off.",
    ],
    issues: [
      "Delivers less power as it gets old.",
      "Too weak, and the PC shuts off under load.",
      "A noisy or dusty fan lets it overheat.",
      "Cheap units can't handle sudden spikes in demand.",
    ],
    whyWhen: {
      why:
        "Every other component runs on power the PSU delivers. A weak or unreliable PSU causes random shutdowns, damaged hardware, and even fires — it's the one part you should never cheap out on.",
      when: [
        "Adding a new GPU that draws more power than the old one.",
        "Upgrading to a higher-end CPU or planning to overclock.",
        "The PSU is old, buzzing, or its fan has stopped spinning.",
        "Building a new PC — pick wattage with 20–30% headroom for future upgrades.",
      ],
    },
    focus: { at: [0.12, -0.62, -0.35], from: [0.75, -0.35, 1.05] },
    model: "/models/psu.glb",
    credits:
      "\"PSU Power Supply Unit\" (https://skfb.ly/oBPC9) by Groovex is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).",
  },
  // --- CPU cooler ---
  {
    id: "cpu-cooler",
    index: "10",
    name: "CPU Cooler",
    tagline: "Keeps the CPU Cool",
    short: "Carries heat away so the CPU stays fast.",
    icon: "Fan",
    overview: {
      description:
        "The cooler carries heat away from the CPU. Metal pulls the heat out and a fan blows it into the case air.",
      realWorld:
        "Without a cooler, a modern CPU would slow itself right down within seconds to avoid damage.",
      fact:
        "A busy CPU gives off as much heat as a small kettle element — all from a chip the size of a stamp.",
    },
    specs: [
      { label: "Type", value: "Tower Air" },
      { label: "Fan Size", value: "120 mm" },
      { label: "Socket Support", value: "LGA / AM5" },
      { label: "TDP Rating", value: "220 W" },
      { label: "Noise", value: "≤ 28 dBA" },
    ],
    functions: [
      "Pulls heat off the CPU.",
      "Blows that heat into the case airflow.",
      "Lets the CPU stay fast during long jobs.",
      "Keeps temperatures safe for years.",
    ],
    issues: [
      "Dried thermal paste stops heat getting out.",
      "Dust between the fins blocks airflow.",
      "A dead water pump makes temperatures spike.",
      "Fitted too loose or crooked, it cools badly.",
    ],
    whyWhen: {
      why:
        "The cooler keeps the CPU below the temperature where it starts to throttle (slow itself down to protect itself). A better cooler means sustained speed under long loads and a much quieter PC.",
      when: [
        "CPU temperatures cross 85–90 °C under load.",
        "You want to overclock or use a K/X-series unlocked chip.",
        "The stock cooler is loud even at idle.",
        "Building in a hot climate or a small case with limited airflow.",
      ],
    },
    focus: { at: [-0.05, 0.42, -0.42], from: [-0.25, 0.95, 0.85] },
    model: "/models/cpu_fan.glb",
    credits:
      "\"(Free) AMD Wraith Stealth CPU Cooler\" (https://skfb.ly/pJXNM) by PolyDavid is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).",
  },
  // --- Case fans ---
  {
    id: "case-fans",
    index: "11",
    name: "Case Fans",
    tagline: "Airflow Through the Case",
    short: "Pull cool air in and push hot air out.",
    icon: "Wind",
    overview: {
      description:
        "Case fans move air through the computer: cool air in at the front, hot air out at the back and top.",
      realWorld:
        "Good airflow often helps more than an expensive cooler, because every part breathes the same case air.",
      fact:
        "A bigger fan moves more air at the same noise level, which is why large slow fans are the quiet choice.",
    },
    specs: [
      { label: "Size", value: "120 mm" },
      { label: "Bearing", value: "Fluid Dynamic" },
      { label: "RPM", value: "500 – 1,800" },
      { label: "Airflow", value: "62 CFM" },
      { label: "Noise", value: "≤ 26 dBA" },
    ],
    functions: [
      "Pull cool air into the case.",
      "Push warm air out the back and top.",
      "Keep slight pressure inside so less dust gets in.",
      "Aim fresh air at the CPU and graphics card.",
    ],
    issues: [
      "Worn bearings start to rattle or grind.",
      "Dust on the blades makes them wobble.",
      "Loose screws pass buzzing into the case.",
      "Not plugged in, so they never spin.",
    ],
    whyWhen: {
      why:
        "Case fans move hot air out and cool air in. Without enough airflow, even the best CPU cooler and GPU heatsink overheat because they're just breathing the same recycled hot air.",
      when: [
        "GPU or CPU temps climb into the throttling range under load.",
        "The case has only one intake or exhaust — most builds want 3–6 fans total.",
        "You want a positive-pressure (dust-reducing) setup.",
        "Silent PC build — swap small fast fans for large slow ones.",
      ],
    },
    focus: { at: [0.0, 0.45, 1.08], from: [0.15, 0.55, 2.1] },
    model: "/models/case_fans.glb",
    credits:
      "\"CPU_fan SOGUTUCU\" (https://skfb.ly/6S8JV) by sinemmbagcioglu is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).",
  },
  // --- Keyboard ---
  {
    id: "keyboard",
    index: "12",
    name: "Keyboard",
    tagline: "Typing and Commands",
    short: "The main way you type and control the computer.",
    icon: "Keyboard",
    overview: {
      description:
        "The keyboard is how you type and give commands. Every key press is turned into a letter or a shortcut by the computer.",
      realWorld:
        "Most computer work starts here. Mechanical keyboards feel firm and clicky; flat membrane ones are quieter and thinner.",
      fact:
        "A good mechanical keyboard reads every key you hold at once, so fast typing never drops a letter.",
    },
    specs: [
      { label: "Layout", value: "Full / TKL / 75%" },
      { label: "Switch Type", value: "Mechanical" },
      { label: "Connection", value: "USB-C / 2.4 GHz / BT" },
      { label: "Backlight", value: "Per-key RGB" },
      { label: "Key Count", value: "104" },
    ],
    functions: [
      "Types letters, numbers, and symbols.",
      "Runs shortcuts that save time.",
      "Controls movement in games.",
      "Supports accessibility options like sticky keys.",
    ],
    issues: [
      "Dust and crumbs make keys stick.",
      "The most-used keys wear out first.",
      "Wireless keyboards lag or drop out.",
      "A spilled drink kills the electronics.",
    ],
    whyWhen: {
      why:
        "The keyboard is your primary input device. A good one improves typing speed, comfort during long sessions, and reaction time in games — a bad one causes wrist pain and typos.",
      when: [
        "You type all day for work or study.",
        "You play competitive games where key response matters.",
        "You experience wrist strain — consider ergonomic or split layouts.",
        "The current keyboard has failing keys or feels mushy.",
      ],
    },
    focus: { at: [0.0, 0.05, 0.0], from: [0.0, 1.0, 1.6] },
    model: "/models/keyboard.glb",
    credits:
      "\"keyboard\" (https://skfb.ly/6UFI8) by 45P3R4 is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).",
  },
  // --- Mouse ---
  {
    id: "mouse",
    index: "13",
    name: "Mouse",
    tagline: "Pointing and Clicking",
    short: "Moves the cursor and handles your clicks.",
    icon: "MousePointer2",
    overview: {
      description:
        "The mouse turns hand movement into cursor movement. A light sensor underneath reads the surface thousands of times a second.",
      realWorld:
        "A good sensor follows tiny wrist movements, which matters for aiming in games and detailed design work.",
      fact:
        "A gaming mouse checks its position up to 8,000 times a second — far faster than your eye can follow.",
    },
    specs: [
      { label: "Sensor", value: "Optical" },
      { label: "DPI", value: "400 – 26,000" },
      { label: "Buttons", value: "6" },
      { label: "Connection", value: "2.4 GHz / BT / USB" },
      { label: "Weight", value: "58 g" },
    ],
    functions: [
      "Moves the cursor around the screen.",
      "Clicks, selects, and drags.",
      "Scrolls through pages.",
      "Switches to finer movement for precise work.",
    ],
    issues: [
      "Dust on the sensor makes the cursor jump.",
      "Worn switches cause unwanted double-clicks.",
      "Worn feet make it drag on the mat.",
      "Wireless interference causes lag.",
    ],
    whyWhen: {
      why:
        "The mouse controls where you look and click. Precision, comfort, and click feel decide how fast you can navigate, design, or aim in games — a cheap mouse causes fatigue and misclicks.",
      when: [
        "You do design, CAD, or photo editing — need a precise, adjustable-DPI sensor.",
        "You game competitively — need a high polling rate and low-latency sensor.",
        "You feel wrist or thumb strain with the current mouse.",
        "You added a high-resolution or multi-monitor setup.",
      ],
    },
    focus: { at: [0.0, 0.02, 0.0], from: [0.0, 0.9, 1.4] },
    model: "/models/mouse.glb",
    credits:
      "\"Low poly - Computer Mouse [FREE] Download\" (https://skfb.ly/pM8xn) by IQINISO is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).",
  },
  // --- Monitor ---
  {
    id: "monitor",
    index: "14",
    name: "Monitor",
    tagline: "The Screen You Look At",
    short: "The screen that shows what the computer draws.",
    icon: "Monitor",
    overview: {
      description:
        "The monitor shows the result of everything the computer works out. The graphics card draws each picture and the screen redraws it many times a second.",
      realWorld:
        "Size, sharpness, and how often it redraws decide how comfortable the PC feels. A 144 Hz screen redraws over twice as often as a basic one, so motion looks smoother.",
      fact:
        "A 4K screen updates over 8 million dots up to 144 times a second, without you ever seeing it happen.",
    },
    specs: [
      { label: "Panel", value: "IPS" },
      { label: "Resolution", value: "2560 × 1440" },
      { label: "Refresh Rate", value: "144 Hz" },
      { label: "Response Time", value: "1 ms" },
      { label: "Ports", value: "HDMI 2.1 / DP 1.4 / USB-C" },
    ],
    functions: [
      "Shows the picture the graphics card draws.",
      "Displays true colour for photo and video work.",
      "Matches the graphics card's pace so the image never tears.",
      "Acts as a hub for USB and video cables.",
    ],
    issues: [
      "Dead dots from manufacturing faults.",
      "Light leaking around the panel edges.",
      "Extra picture processing adds delay.",
      "OLED screens can keep a faint ghost of still images.",
    ],
    whyWhen: {
      why:
        "The monitor is the only part of the PC you actually look at — hardware quality is worthless if you can't see it clearly. Refresh rate, colour accuracy, and size decide how enjoyable and productive the whole PC feels.",
      when: [
        "Eye strain from long hours on a small or low-resolution screen.",
        "Gaming — a higher refresh (144 Hz+) feels dramatically smoother.",
        "Colour, photo, or video work — need an sRGB or wide-gamut display.",
        "Productivity — dual monitors or one big ultrawide saves hours per week.",
      ],
    },
    focus: { at: [0.0, 0.1, 0.0], from: [0.0, 1.2, 2.2] },
    model: "/models/monitor.glb",
    credits:
      "\"Acer monitor\" (https://skfb.ly/o8vT7) by Turtle_Flipper is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).",
  },
  // --- UPS (uninterruptible power supply) ---
  {
    id: "ups",
    index: "15",
    name: "UPS",
    tagline: "Uninterruptible Power Supply",
    short: "A battery that keeps the PC alive through power cuts.",
    icon: "BatteryCharging",
    overview: {
      description:
        "A UPS is a battery between the wall socket and your PC. When the power cuts out it takes over instantly, so you can save your work and shut down properly.",
      realWorld:
        "It also smooths out surges and dips — the rough power that slowly wears down power supplies and drives.",
      fact:
        "A UPS switches to its battery in under a hundredth of a second, so the PC never notices the blackout.",
    },
    specs: [
      { label: "Capacity", value: "700 VA / 420 W" },
      { label: "Battery", value: "12 V, 7 Ah" },
      { label: "Runtime", value: "~10 min at full load" },
      { label: "Outlets", value: "8 × C13" },
      { label: "Surge Protection", value: "480 J" },
    ],
    functions: [
      "Keeps the PC running through a power cut.",
      "Blocks surges and smooths rough power.",
      "Gives you time to save and shut down safely.",
      "Steadies the voltage where the grid is unreliable.",
    ],
    issues: [
      "Batteries hold less charge after a few years.",
      "Blocked vents let the battery overheat.",
      "Fails to switch over when the power flickers fast.",
      "Basic models still let dips through.",
    ],
    whyWhen: {
      why:
        "A UPS is a battery that keeps the PC running for a few minutes after a power cut, so you can save work and shut down safely. Without one, a blackout mid-write can corrupt files or damage drives.",
      when: [
        "You live in an area with frequent power cuts or brownouts.",
        "You run a home server, streaming rig, or important workstation.",
        "You do long tasks (renders, exports, downloads) you can't afford to restart.",
        "You are protecting a NAS, security DVR, or network gear from data loss.",
      ],
    },
    focus: { at: [0, 0.05, 0], from: [0.35, 0.6, 1.6] },
    model: "/models/ups.glb",
    credits:
      "\"APC Battery Backup UPS\" (https://sketchfab.com/3d-models/apc-battery-backup-ups-b5c5af44c00848d3bad02327e3cec236) by Graham Rust is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).",
  },
  // --- AVR (automatic voltage regulator) ---
  {
    id: "avr",
    index: "16",
    name: "AVR",
    tagline: "Automatic Voltage Regulator",
    short: "Keeps the mains voltage steady to protect your PC.",
    icon: "Zap",
    overview: {
      description:
        "An AVR sits between the wall socket and your PC and keeps the voltage steady. When the mains dips or spikes, it corrects it straight away.",
      realWorld:
        "Where the power is unreliable this is the first line of defence. Dips and spikes quietly damage power supplies and boards over time.",
      fact:
        "An AVR does not store power like a UPS — it only steadies it. For a blackout you still need a battery.",
    },
    specs: [
      { label: "Input Voltage", value: "140 – 280 VAC" },
      { label: "Output Voltage", value: "220 V ± 8%" },
      { label: "Capacity", value: "1,000 VA / 600 W" },
      { label: "Outlets", value: "6 × Universal" },
      { label: "Surge Protection", value: "Built-in" },
    ],
    functions: [
      "Steadies the voltage when the mains dips or spikes.",
      "Stops spikes before they reach your parts.",
      "Feeds the power supply steady power.",
      "Protects against faulty wiring.",
    ],
    issues: [
      "Worn relays click over and over.",
      "Overheats when pushed to its limit.",
      "Voltage sags under a heavy, constant load.",
      "Surge protection weakens with age.",
    ],
    whyWhen: {
      why:
        "An AVR smooths spikes and drops from an unstable electrical supply, so the PSU sees a steady voltage. It protects sensitive electronics in areas where the grid delivers 180–260 V instead of a clean 220 V.",
      when: [
        "The mains voltage fluctuates a lot (lights dim or brighten randomly).",
        "You've had power surges damage electronics before.",
        "You use expensive equipment — workstations, servers, medical, audio.",
        "You live somewhere with an unreliable grid — pair with a UPS for full protection.",
      ],
    },
    focus: { at: [0, 0.05, 0], from: [0.35, 0.6, 1.6] },
    model: "/models/avr.glb",
    credits:
      "\"Automatic Voltage Regulator (AVR)\" (https://skfb.ly/oMqpy) by seiippai is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).",
  },
];

// Look up a single component by its id. Returns undefined if no matching component exists.
export function getComponent(id: string): ComponentInfo | undefined {
  return COMPONENTS.find((c) => c.id === id);
}
