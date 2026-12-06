// Lecture content for the /explore page's Teach Mode.
//
// The explorer's own data (components.ts) answers "what is this part?".
// This file answers the questions a professor asks in front of a class:
// what is the one idea students must leave with, how does the thing work
// in principle, and what question can I put to the room to check it landed.
//
// Data-only (no React). Keyed by the component ids used in components.ts.
//
// Highlighting: wrap the words students must take away in ==double equals==.
// The lecture renders those with a marker-pen background, so a class can see
// at a glance which part of a sentence carries the point. Keep each one to a
// phrase — highlighting everything highlights nothing.

/** One step in the "how it works" walkthrough. */
export type TeachStep = {
  /** Short name of the step, shown large (e.g. "FETCH"). */
  label: string;
  /** One or two sentences the professor explains or reads aloud. ==Marked==. */
  body: string;
};

/** The whole lecture for one component. */
export type TeachTopic = {
  /** The single sentence students must leave with. ==Marked==. */
  bigIdea: string;
  /** An everyday comparison that makes the big idea concrete. ==Marked==. */
  analogy: string;
  /** The working principle, broken into ordered steps. */
  steps: TeachStep[];
  /**
   * True when the steps run round and round rather than once through, so
   * the flow diagram loops the last step back to the first.
   */
  cycle?: boolean;
  /** A question to put to the class, with the answer for the professor. */
  ask: { question: string; answer: string };
};

export const TEACH_TOPICS: Record<string, TeachTopic> = {
  "pc-case": {
    bigIdea:
      "A computer is many separate parts. They only behave as one machine because something ==holds them in place and keeps air moving over them==.",
    analogy:
      "Think of a ribcage. It produces nothing by itself, but it ==holds the organs in the right places== and protects them.",
    steps: [
      {
        label: "Hold everything still",
        body: "Every part ==bolts to a fixed point==, so nothing moves, nothing hangs on its cable, and no bare metal touches a board.",
      },
      {
        label: "Breathe in",
        body: "Fans at the front ==pull cool room air into the case==.",
      },
      {
        label: "Pick up the heat",
        body: "That air flows across the hot parts, and ==the heat moves into the air== rather than staying in the metal.",
      },
      {
        label: "Breathe out",
        body: "Fans at the back and top ==push the warm air out of the case==, and the cycle repeats continuously.",
      },
    ],
    cycle: true,
    ask: {
      question: "If we sealed every opening in the case, what would happen to the computer?",
      answer:
        "It would overheat. The parts keep producing heat whatever we do; with no air moving through, ==the heat has nowhere to go==, so the temperature climbs until the CPU slows itself down or shuts off.",
    },
  },

  cpu: {
    bigIdea:
      "A CPU does not think. It ==repeats one simple cycle billions of times a second==, and that repetition is what we call computing.",
    analogy:
      "A cook working through a recipe card: ==read one line, work out what it means, do it==, then move to the next line.",
    steps: [
      {
        label: "Fetch",
        body: "The CPU ==takes the next instruction from RAM== — the list of jobs the computer has written down for it.",
      },
      {
        label: "Decode",
        body: "It ==works out what the job is asking==: what to do, and which numbers to do it with.",
      },
      {
        label: "Execute",
        body: "It does the work — ==adds, compares, or moves== the numbers — and gets an answer.",
      },
      {
        label: "Write back",
        body: "The answer is ==put somewhere it can be found again==, and the cycle begins with the next job.",
      },
    ],
    cycle: true,
    ask: {
      question: "A CPU runs at 3 GHz. Roughly how many of these cycles happen while you blink?",
      answer:
        "A blink lasts about a third of a second, so ==around a billion cycles==. That is why a computer feels instant to us — it has done an enormous amount of work before we notice anything at all.",
    },
  },

  motherboard: {
    bigIdea:
      "Parts cannot talk to each other directly. The motherboard is ==the shared road system that every signal and every watt travels on==.",
    analogy:
      "A city's roads and power lines. Nothing is produced there, but ==nothing in the city works without them==.",
    steps: [
      {
        label: "Power arrives",
        body: "==One thick plug brings power== from the power supply into the board.",
      },
      {
        label: "Power is shared out",
        body: "The board converts it to ==the exact voltage each part needs== — the CPU and the memory do not want the same thing.",
      },
      {
        label: "Data travels",
        body: "==Copper lines buried in the board== carry signals between the CPU, memory, graphics card, and drives.",
      },
      {
        label: "Order is kept",
        body: "The chipset ==decides whose turn it is==, so two parts never talk over each other on the same line.",
      },
    ],
    ask: {
      question: "Why can't you put any CPU into any motherboard?",
      answer:
        "The socket and the board's wiring are designed around one family of chips. A different chip has ==a different number of contacts in a different arrangement==, so its signals would not arrive where the board expects them.",
    },
  },

  ram: {
    bigIdea:
      "A computer keeps what it is working on right now in a small fast place, and everything else in a large slow place. ==RAM is the fast place==.",
    analogy:
      "Your desk versus the filing cabinet. The desk is small, but ==everything on it is within arm's reach==.",
    steps: [
      {
        label: "Load",
        body: "When you open an app, it is ==copied from storage into RAM==.",
      },
      {
        label: "Work",
        body: "The CPU reads and changes it there, because RAM ==answers in billionths of a second==.",
      },
      {
        label: "Run out",
        body: "When RAM fills, the computer ==pushes the least-used work back to storage== to make room.",
      },
      {
        label: "Forget",
        body: "RAM ==needs power to hold anything at all==. Cut the power and it is blank — which is why we save files.",
      },
    ],
    ask: {
      question: "You open thirty browser tabs and the whole PC crawls. What is actually happening?",
      answer:
        "RAM is full, so the computer keeps moving tabs out to storage and back again. ==Storage is thousands of times slower than RAM==, and you feel every one of those trips.",
    },
  },

  gpu: {
    bigIdea:
      "A CPU is a few very clever workers. A GPU is thousands of simple ones. For a screen full of pixels, ==thousands of simple workers win==.",
    analogy:
      "One professor can solve a hard problem alone. But to mark ten thousand identical papers, ==you want ten thousand markers==.",
    steps: [
      {
        label: "Receive the scene",
        body: "The program hands the GPU a description: ==shapes, positions, colours, lights==.",
      },
      {
        label: "Split the work",
        body: "That scene is cut into ==thousands of tiny identical jobs== — roughly one per small piece of the picture.",
      },
      {
        label: "Compute together",
        body: "Every core solves its own piece ==at the same moment==, rather than one after another.",
      },
      {
        label: "Send the frame",
        body: "The finished picture goes to the screen, and the whole process repeats ==sixty or more times a second==.",
      },
    ],
    cycle: true,
    ask: {
      question: "Why is the same chip good at both games and artificial intelligence?",
      answer:
        "Both are the same shape of problem: ==one simple calculation repeated over an enormous amount of data==. That is exactly what thousands of parallel cores are built for.",
    },
  },

  ssd: {
    bigIdea:
      "Storage has to remember without power. An SSD does it by ==trapping electric charge inside tiny cells==, with nothing moving at all.",
    analogy:
      "Millions of tiny switches that ==stay exactly where you left them==, even after you leave the room.",
    steps: [
      {
        label: "Write",
        body: "A charge is pushed into a cell and ==trapped there behind an insulating layer==.",
      },
      {
        label: "Remember",
        body: "The trapped charge ==stays put for years with no power connected==.",
      },
      {
        label: "Read",
        body: "The drive measures each cell's charge and ==reports back a 0 or a 1==.",
      },
      {
        label: "Erase",
        body: "To reuse a cell the charge must be cleared, and each cell survives ==only so many erase cycles==.",
      },
    ],
    cycle: true,
    ask: {
      question: "Why is an SSD so much faster than a hard drive, even on the same cable?",
      answer:
        "A hard drive has to move an arm and wait for the disc to bring the data round. An SSD just checks an address electrically — ==there is nothing to move, so there is nothing to wait for==.",
    },
  },

  "m2-ssd": {
    bigIdea:
      "An M.2 drive uses the same memory chips as any other SSD. The speed comes from ==removing the cable and talking to the CPU directly==.",
    analogy:
      "The same goods, but delivered on ==a private road to the door== instead of the shared public road.",
    steps: [
      {
        label: "Sit on the board",
        body: "The stick plugs into a slot wired straight into the motherboard — ==no data cable, no power cable==.",
      },
      {
        label: "Use the fast lanes",
        body: "It talks over PCIe, ==the same high-speed lanes the graphics card uses==.",
      },
      {
        label: "Queue in parallel",
        body: "It handles ==thousands of requests at once== instead of forming a single line.",
      },
      {
        label: "Throttle when hot",
        body: "All that speed makes heat, so the drive deliberately ==slows itself to stay within a safe temperature==.",
      },
    ],
    ask: {
      question: "Two drives hold identical memory chips, yet one is ten times faster. Where did the speed come from?",
      answer:
        "Not from the chips — ==from the connection==. The slower one is limited by the SATA cable; the M.2 drive uses the far wider PCIe lanes straight to the CPU.",
    },
  },

  hdd: {
    bigIdea:
      "A hard drive stores data as ==magnetic direction on a spinning disc==. Being mechanical makes it cheap and large — and slow.",
    analogy:
      "A record player. The disc spins, and ==an arm moves to the track it needs==.",
    steps: [
      {
        label: "Spin",
        body: "The discs turn constantly, ==about 7,200 times every minute==.",
      },
      {
        label: "Seek",
        body: "The arm ==swings to the ring of the disc== where the data lives.",
      },
      {
        label: "Wait",
        body: "It then ==waits for the right spot== on that ring to come round underneath it.",
      },
      {
        label: "Read or write",
        body: "The head senses, or flips, ==the magnetic direction of each tiny area== passing below.",
      },
    ],
    cycle: true,
    ask: {
      question: "Why is a hard drive reasonably fast for one big file but very slow for a thousand small ones?",
      answer:
        "==The slow part is seeking and waiting, not reading==. One big file is collected in a single continuous sweep; a thousand small files means a thousand separate journeys.",
    },
  },

  "power-supply": {
    bigIdea:
      "The wall gives high voltage that reverses direction fifty times a second. Chips need ==low voltage that never wavers==. The power supply is that translation.",
    analogy:
      "A dam on a river. Wild water goes in; ==a controlled, steady flow comes out==.",
    steps: [
      {
        label: "Step down",
        body: "A transformer ==cuts the high wall voltage down== to a low one.",
      },
      {
        label: "Straighten",
        body: "Rectifiers turn the back-and-forth current into ==current that flows one way only==.",
      },
      {
        label: "Smooth",
        body: "Capacitors ==fill in the dips== so the output stops rippling.",
      },
      {
        label: "Hold steady",
        body: "A control circuit ==watches the output constantly and corrects it== as parts suddenly demand more or less.",
      },
    ],
    ask: {
      question: "Why can a cheap power supply damage other parts, instead of simply failing by itself?",
      answer:
        "Because ==it passes its problem downstream==. If it cannot hold the voltage steady, every part connected to it receives spikes and dips, and that slowly destroys them.",
    },
  },

  "cpu-cooler": {
    bigIdea:
      "==You cannot destroy heat, only move it==. A cooler is a chain that carries heat from a chip the size of a stamp out into the room.",
    analogy:
      "Passing a hot pan along a line of hands ==until it reaches the window==.",
    steps: [
      {
        label: "Make contact",
        body: "Thermal paste ==fills the microscopic gaps== so heat can cross from the chip into the cooler's metal base.",
      },
      {
        label: "Carry it away",
        body: "Heat pipes move it quickly to the fins, using a liquid inside that ==boils at the hot end and condenses at the cold end==.",
      },
      {
        label: "Spread it out",
        body: "Thin fins turn a tiny hot area into ==a large surface in contact with the air==.",
      },
      {
        label: "Blow it off",
        body: "The fan keeps ==replacing the warmed air== between the fins with cooler air.",
      },
    ],
    cycle: true,
    ask: {
      question: "Why does adding more thermal paste make cooling worse rather than better?",
      answer:
        "Paste conducts heat far worse than metal does. ==Its only job is to fill air gaps==. A thick layer adds extra distance that the heat has to cross.",
    },
  },

  "case-fans": {
    bigIdea:
      "A fan cools nothing by itself. It only moves air — and cooling happens because ==moving air carries the heat away with it==.",
    analogy:
      "Blowing on hot soup. Your breath is not cold; ==it simply takes the heat away==.",
    steps: [
      {
        label: "Push air",
        body: "Angled blades ==push air in one direction==, creating a steady stream.",
      },
      {
        label: "Make a path",
        body: "Intake at the front and exhaust at the back means the air ==must cross the hot parts== on its way through.",
      },
      {
        label: "Carry heat",
        body: "Air touching a hot heatsink warms and leaves; ==cooler air immediately takes its place==.",
      },
      {
        label: "Balance the pressure",
        body: "Slightly ==more air coming in than going out== keeps dust from being drawn in through every gap.",
      },
    ],
    cycle: true,
    ask: {
      question: "Two fans are the same size. One spins fast and is loud, the other spins slowly and is quiet — yet they cool equally. How?",
      answer:
        "They move the same volume of air; the quiet one does it with a better blade rather than more speed. ==Noise comes from air speed and turbulence==, not from the cooling itself.",
    },
  },

  keyboard: {
    bigIdea:
      "A keyboard sends no letters at all. ==It sends the position of the key you pressed==, and the computer decides what that position means.",
    analogy:
      "Seat numbers in a theatre. The seat does not know your name — ==only where it is==.",
    steps: [
      {
        label: "Close a contact",
        body: "Pressing a key closes a switch at ==one crossing point of a grid== of rows and columns.",
      },
      {
        label: "Scan the grid",
        body: "The keyboard's own chip checks every row and column ==hundreds of times a second== and finds which crossing closed.",
      },
      {
        label: "Send a code",
        body: "It ==sends a number for that position==, plus whether the key went down or came back up.",
      },
      {
        label: "Translate",
        body: "The operating system ==maps that number to a character== using whichever layout you selected.",
      },
    ],
    ask: {
      question: "Why does the same physical keyboard type different letters when you change the system language?",
      answer:
        "Because the keyboard only ever reports a position. ==The letter is chosen later==, by the layout the operating system applies to that position.",
    },
  },

  mouse: {
    bigIdea:
      "A mouse has no idea where it is. ==It only knows how far it just moved==, and the computer adds those movements up.",
    analogy:
      "Walking across a dark room counting your steps. You never know the room — ==only the distance since the last step==.",
    steps: [
      {
        label: "Light the surface",
        body: "An LED or laser ==lights up the small patch of desk== directly underneath.",
      },
      {
        label: "Photograph it",
        body: "A tiny camera takes ==thousands of pictures of that patch every second==.",
      },
      {
        label: "Compare pictures",
        body: "A chip compares each picture with the one before it and works out ==which way the pattern shifted==.",
      },
      {
        label: "Report the distance",
        body: "It sends that shift to the computer, which ==moves the cursor by the matching amount==.",
      },
    ],
    cycle: true,
    ask: {
      question: "Why does a mouse stop working on clean glass?",
      answer:
        "There is no pattern to compare. ==Every picture looks identical to the one before==, so the mouse concludes it has not moved.",
    },
  },

  monitor: {
    bigIdea:
      "A screen never shows a moving picture. ==It shows one still image, replaces it, and repeats== — fast enough that your eye fuses them into motion.",
    analogy:
      "A flip book. Every page is still; ==the speed is what makes it move==.",
    steps: [
      {
        label: "Receive a frame",
        body: "The graphics card sends ==one complete picture== down the cable.",
      },
      {
        label: "Light the pixels",
        body: "Each pixel sets its ==red, green, and blue parts== to the brightness that frame asks for.",
      },
      {
        label: "Hold it",
        body: "The image stays on screen for ==a few thousandths of a second==.",
      },
      {
        label: "Replace it",
        body: "The next frame arrives and the whole surface updates — ==60 to 144 times every second==.",
      },
    ],
    cycle: true,
    ask: {
      question: "Both a 60 Hz and a 144 Hz screen show 'moving' pictures. Why does the 144 Hz one feel smoother?",
      answer:
        "It shows more than twice as many stills in the same second, so ==the change between one image and the next is smaller== and your eye sees less of a jump.",
    },
  },

  ups: {
    bigIdea:
      "Mains power can disappear in an instant, but ==a computer needs power that never stops== for even a moment. A UPS fills that gap from a battery.",
    analogy:
      "A relay runner already running alongside, ready to take the baton ==without the race ever pausing==.",
    steps: [
      {
        label: "Watch",
        body: "The UPS ==measures the incoming mains voltage continuously==.",
      },
      {
        label: "Charge",
        body: "While the power is healthy it passes it through to your equipment and ==keeps its own battery topped up==.",
      },
      {
        label: "Switch over",
        body: "When the mains fails it switches to the battery ==in under a hundredth of a second== — faster than the PC can notice.",
      },
      {
        label: "Warn",
        body: "It beeps and signals the computer, so work can be ==saved and the system shut down properly==.",
      },
    ],
    ask: {
      question: "A UPS is rated for ten minutes. Why isn't that enough to work through a long blackout?",
      answer:
        "It was never meant to be. Its job is to buy you enough time to save your work and shut down safely — ==the battery is sized in minutes, not hours==.",
    },
  },

  avr: {
    bigIdea:
      "Mains power that looks steady can swing far above and below its rated voltage. An AVR ==corrects those swings before they reach your hardware==.",
    analogy:
      "A thermostat for electricity. It measures constantly and ==corrects in both directions==.",
    steps: [
      {
        label: "Measure",
        body: "It reads the incoming voltage ==many times a second==.",
      },
      {
        label: "Compare",
        body: "It checks that reading against ==the voltage your equipment is built for==.",
      },
      {
        label: "Correct",
        body: "It switches to ==a different transformer tap== to push the voltage up or pull it down.",
      },
      {
        label: "Pass it on",
        body: "The power supply downstream only ever sees ==a steady, well-behaved voltage==.",
      },
    ],
    cycle: true,
    ask: {
      question: "If a building already has an AVR, does it still need a UPS?",
      answer:
        "Yes. An AVR corrects power that is present — it stores none. When the power fails completely, ==only a battery can keep the computer alive==.",
    },
  },
};

/** Look up the lecture for one component id, or undefined if none exists. */
export function getTeachTopic(id: string): TeachTopic | undefined {
  return TEACH_TOPICS[id];
}
