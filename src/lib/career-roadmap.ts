// Career roadmap content for IT students in Cambodia.
//
// Voice: a professor talking to a first-year student. Short sentences, plain
// words, but every step says WHY you learn it and where students get stuck.
// Students follow a path they understand; they abandon a list of topics.
//
// Eight paths, chosen for what the Cambodian market actually hires — and
// every one tagged with the sectors that employ it here.
// Data-only (no React), like lecture-data.ts.

/** A place to learn. Internal route, or a free outside site. */
export type RoadmapLink = {
  label: string;
  href: string;
  /** Keep this under ten words. */
  note: string;
  external?: boolean;
};

/** One step of a path. Three steps per path, no more. */
export type Step = {
  title: string;
  /** Plain time, e.g. "First 3 months". */
  when: string;
  /** 3–4 items, in plain words. */
  learn: string[];
  /** Why this step comes before the next one. One sentence. */
  why: string;
  /** The one thing you make at the end. */
  make: string;
};

/** An employer sector, as a student would recognise it. */
export type SectorId =
  | "banking"
  | "government"
  | "education"
  | "telecom"
  | "ngo"
  | "commerce"
  | "industry";

export type Path = {
  id: string;
  /** Plain-words name a student understands. */
  title: string;
  /** What the job is called on job adverts. */
  jobName: string;
  /** Khmer job name — review before publishing. */
  jobNameKm: string;
  /** One sentence: what you do all day. */
  what: string;
  /** Honest read of local demand. Not a survey — a teacher's judgement. */
  demand: string;
  /** Sectors that hire this in Cambodia, most first. */
  sectors: SectorId[];
  /** The one idea that makes this whole job make sense. */
  bigIdea: string;
  /** Two short reasons to choose this. */
  likeThisIf: [string, string];
  /** The mistake that costs students the most time. */
  stuck: string;
  /** What this path looks like in the Cambodian market. */
  market: {
    /** Who is hiring for it here, named. */
    hiring: string;
    /** Which national policy pillar this work sits under. */
    policy: string;
    /** The one thing that gets a Cambodian graduate hired for this. */
    edge: string;
  };
  steps: [Step, Step, Step];
  /** Words to type into a job website. */
  searchFor: string[];
  links: RoadmapLink[];
};

/* ── How to read this page ──────────────────────────────────── */

export const HOW_TO_READ = [
  "Every path here is a job that exists in Cambodia now. Where a claim is about policy, the government source is linked so you can check it.",
  "The order matters, the dates do not. Months assume a few hours a week — go faster if you can, slower if life happens.",
  "Read the why under each step. If you know why you are learning something, you will keep learning it.",
  "Finish the small thing at the end of each step. A project you finished teaches you more than a course you watched.",
];

/* ── Who employs IT people in Cambodia ──────────────────────── */

export const SECTORS: {
  id: SectorId;
  name: string;
  /** One word, for the branch labels on the map. */
  short: string;
  nameKm: string;
  what: string;
  hires: string;
}[] = [
  {
    id: "banking",
    name: "Banking & finance",
    short: "Banking",
    nameKm: "ធនាគារ និងហិរញ្ញវត្ថុ",
    what:
      "Commercial banks, microfinance institutions, insurers and the payment companies around Bakong and KHQR. The largest and best-paying technology employer in the country, and the one with the most junior openings.",
    hires: "Web, mobile, data, security, network",
  },
  {
    id: "government",
    name: "Government & ministries",
    short: "Government",
    nameKm: "រាជរដ្ឋាភិបាល និងក្រសួង",
    what:
      "Ministries and agencies moving services online under the Digital Government Policy. Slower hiring and lower pay than a bank, but stable, and the systems are national in scale.",
    hires: "Network, security, data, web",
  },
  {
    id: "education",
    name: "Education",
    short: "Education",
    nameKm: "អប់រំ",
    what:
      "Universities, high schools, vocational centres and private training schools. Every one of them needs somebody to keep the computers running — and somebody to teach the subject.",
    hires: "Teaching, network, support",
  },
  {
    id: "telecom",
    name: "Telecom & internet providers",
    short: "Telecom",
    nameKm: "ទូរគមនាគមន៍",
    what:
      "Mobile operators, ISPs and data centres. The deepest networking and security work in the country happens here, and they train the people they hire.",
    hires: "Network, security, data",
  },
  {
    id: "ngo",
    name: "NGOs & development",
    short: "NGOs",
    nameKm: "អង្គការក្រៅរដ្ឋាភិបាល",
    what:
      "Development agencies, health and education programmes, UN bodies. They collect far more data than they can read, and reporting is contractual, not optional.",
    hires: "Data, support, web",
  },
  {
    id: "commerce",
    name: "Retail, e-commerce & delivery",
    short: "Commerce",
    nameKm: "ពាណិជ្ជកម្ម និងដឹកជញ្ជូន",
    what:
      "Online sellers, delivery and ride apps, supermarkets and restaurant groups. The fastest-moving sector, and the easiest place to get a first job without a long CV.",
    hires: "Web, mobile, design, data",
  },
  {
    id: "industry",
    name: "Factories, hotels & hospitals",
    short: "Industry",
    nameKm: "រោងចក្រ សណ្ឋាគារ និងមន្ទីរពេទ្យ",
    what:
      "Garment and manufacturing plants, hotel groups, clinics and hospitals. Unglamorous, widely spread across the provinces, and almost always short of IT staff.",
    hires: "Support, network, robotics",
  },
];

/* ── Before any path: the basics everyone needs ─────────────── */

export const BASICS: {
  title: string;
  titleKm: string;
  why: string;
  links: RoadmapLink[];
}[] = [
  {
    title: "Know how computers work",
    titleKm: "ដឹងពីរបៀបដែលកុំព្យូទ័រដំណើរការ",
    why: "Hardware, software, networks, the internet. Every path below is built on these four. One wrong idea here will confuse you for months, so fix it now while it is cheap.",
    links: [
      { label: "Introduction to IT", href: "/lecture", note: "Our course. Start at Chapter 1." },
      { label: "Computer Anatomy in 3D", href: "/explore", note: "See every part inside a PC." },
    ],
  },
  {
    title: "Read English",
    titleKm: "អានភាសាអង់គ្លេស",
    why: "Almost every guide, error message and interview is in English. You do not need to speak it beautifully — you need to read a page and search for an error. Ten minutes a day is enough.",
    links: [
      {
        label: "MDN for beginners",
        href: "https://developer.mozilla.org/en-US/docs/Learn_web_development",
        note: "Short pages, simple English.",
        external: true,
      },
    ],
  },
  {
    title: "Save your work on GitHub",
    titleKm: "រក្សាទុកការងារលើ GitHub",
    why: "Your diploma says you attended. Your GitHub shows what you can do. Put every exercise there from week one, and in a year you will have the portfolio other students start building the week before they graduate.",
    links: [
      {
        label: "GitHub — get started",
        href: "https://docs.github.com/en/get-started",
        note: "Make an account and your first project.",
        external: true,
      },
    ],
  },
];

/* ── The eight paths ────────────────────────────────────────── */

export const PATHS: Path[] = [
  {
    id: "network",
    title: "Run the network",
    jobName: "Network & IT Administrator",
    jobNameKm: "អ្នកគ្រប់គ្រងបណ្តាញ",
    what: "You keep an organisation's computers, servers, Wi-Fi and internet working.",
    demand: "Widest demand",
    sectors: ["industry", "education", "government", "telecom", "banking"],
    bigIdea:
      "Troubleshooting is an experiment, not a guess: one idea, one test, one change at a time, and write down what you changed. Do that and you can repair a system you have never seen before — which is what this job asks of you every day.",
    likeThisIf: [
      "You like fixing real machines and helping people face to face",
      "You want the widest choice of employers and places to live",
    ],
    stuck:
      "Changing five things at once. Then it works and you have no idea why — so you cannot fix it again next week.",
    market: {
      hiring:
        "Almost every organisation with more than thirty staff: factories, hotels, hospitals, schools, banks, ministries and NGOs. It is the most evenly spread IT job in the country and by far the easiest to find outside Phnom Penh.",
      policy:
        "Digital Infrastructure — one of the two foundations of the national framework, and the Technology priority in the Pentagonal Strategy. Policy builds the backbone; somebody has to keep the office end of it running.",
      edge:
        "Provincial experience counts. Offices outside Phnom Penh struggle to hire, pay reasonably for someone who will genuinely move, and hand you real responsibility years earlier than a Phnom Penh bank would.",
    },
    steps: [
      {
        title: "Hardware and Windows",
        when: "First 3 months",
        learn: ["PC parts", "Installing Windows", "Backups and user accounts"],
        why: "Open a real machine and the fear goes away. Learn backups before anything else — the only unforgivable mistake in this job is losing someone's work.",
        make: "A computer you build and set up yourself.",
      },
      {
        title: "Networks",
        when: "Months 4–8",
        learn: ["IP addresses and subnets", "Switches and routers", "Wi-Fi, cables and the ISP link"],
        why: "You cannot fix what you cannot draw. Once you can explain why the Wi-Fi is slow in one corner of the building, you have stopped being a helper and become an engineer.",
        make: "A small office network you design and build in a free simulator.",
      },
      {
        title: "Servers and cloud",
        when: "Months 9–14",
        learn: ["Linux basics", "One server service", "Monitoring and backups that are tested"],
        why: "A backup you have never restored is not a backup. Proving your recovery works is the habit that separates an administrator from a technician.",
        make: "A Linux file or web server, with a restore you have actually tested.",
      },
    ],
    searchFor: ["IT Officer", "Network Administrator", "System Administrator", "IT Support"],
    links: [
      { label: "Cisco Networking Academy", href: "https://www.netacad.com/", note: "Free courses, certificates and Packet Tracer.", external: true },
      { label: "Professor Messer", href: "https://www.professormesser.com/", note: "Free videos for the CompTIA A+ and Network+.", external: true },
      { label: "Computer Anatomy in 3D", href: "/explore", note: "Take a PC apart on screen." },
      { label: "PC Assembly", href: "/assembly", note: "Build order, step by step." },
    ],
  },
  {
    id: "security",
    title: "Keep systems safe",
    jobName: "Cyber Security Analyst",
    jobNameKm: "អ្នកវិភាគសន្តិសុខសាយប័រ",
    what: "You find the weak spots before criminals do, and write up how to close them.",
    demand: "High — hard to fill",
    sectors: ["banking", "telecom", "government"],
    bigIdea:
      "Systems fail where nobody looked. A builder asks how to make it work; you ask how it could be made to fail. That one change of question is the whole job — and it only stays a job if you practise it on systems you are allowed to touch.",
    likeThisIf: [
      "You always ask how someone could cheat the system",
      "You are careful, patient, and write good notes",
    ],
    stuck:
      "Testing on systems you do not own. It is illegal, it ends careers, and it is unnecessary — the free legal labs below are harder and look better on a CV.",
    market: {
      hiring:
        "Banks and microfinance institutions first — the National Bank's IT-risk expectations drive most of this hiring — then telecoms, the larger ISPs, and government bodies under the digital-government programme.",
      policy:
        "Digital Trust, one of the two foundations of the national framework. Cambodia still has no enacted cybersecurity law and no personal data protection law; both are in preparation, and hiring usually jumps when such laws arrive.",
      edge:
        "Most senior security roles in Cambodia are still filled by expatriates. A Khmer analyst with a recognised certificate and a real lab record has an unusually short path upward — this is the clearest skills gap in the country.",
    },
    steps: [
      {
        title: "Networks and Linux",
        when: "First 4 months",
        learn: ["How computers talk", "IP, ports and protocols", "Linux commands"],
        why: "You cannot defend what you cannot draw. Until you can sketch how a message gets from a phone to a server, every security tool is a button you press and hope.",
        make: "Two test machines on your laptop that can reach each other.",
      },
      {
        title: "How attacks work",
        when: "Months 5–9",
        learn: ["Passwords and phishing", "Common website holes", "Patching and hardening"],
        why: "Most real break-ins are boring: an old password, an unpatched server, a convincing email. Fix the boring things first — that is where the risk actually lives.",
        make: "A one-page security check-up for a small shop or school.",
      },
      {
        title: "Practise legally, then certify",
        when: "Months 10–16",
        learn: ["Practice labs", "Scanning and logging tools", "Writing what you found"],
        why: "Finding a hole is half the work; explaining it so somebody fixes it is the other half. You will be hired for your reports as much as for your tools.",
        make: "Fifty finished practice rooms and one clear written report.",
      },
    ],
    searchFor: ["Security Analyst", "IT Security Officer", "SOC Analyst", "IT Risk Officer"],
    links: [
      { label: "TryHackMe", href: "https://tryhackme.com/", note: "Legal hacking practice. Free rooms first.", external: true },
      { label: "OverTheWire — Bandit", href: "https://overthewire.org/wargames/bandit/", note: "Learn Linux by solving puzzles.", external: true },
      { label: "Cisco Networking Academy", href: "https://www.netacad.com/", note: "Free cybersecurity courses.", external: true },
      { label: "Introduction to IT", href: "/lecture", note: "Cyber Security and Networking chapters." },
    ],
  },
  {
    id: "web",
    title: "Build websites and web systems",
    jobName: "Web Developer",
    jobNameKm: "អ្នកអភិវឌ្ឍន៍គេហទំព័រ",
    what: "You build the pages people click and the system behind them that stores the data.",
    demand: "High",
    sectors: ["banking", "commerce", "government", "ngo"],
    bigIdea:
      "Every web system ever written does three things: take data in, apply the rules, give data back. The page is just the part you can see. Frameworks come and go; those three stay, and once you see them you can read any system in the world.",
    likeThisIf: [
      "You like seeing your work on screen straight away",
      "You like rules, logic and puzzles as much as looks",
    ],
    stuck:
      "Collecting tutorials. Watching someone else build is not practice. Open an empty file, try it yourself, and look things up only when you are stuck.",
    market: {
      hiring:
        "Banks and insurers with in-house web teams, e-commerce and delivery companies, digital agencies in Phnom Penh, ministries putting services online, and NGOs that need reporting portals. Freelance work for small businesses is the usual way in.",
      policy:
        "Digital Business and Digital Government — two of the three pillars. Every SME and every public service the plan wants online needs someone to build and maintain it.",
      edge:
        "Build in Khmer, not only English. Khmer text wrapping, Khmer fonts, long words breaking a layout, Khmer dates and numerals — most portfolios get these wrong. Get them right and you stand out in the first thirty seconds.",
    },
    steps: [
      {
        title: "Make a page",
        when: "First 3 months",
        learn: ["HTML", "CSS", "Looks right on a phone", "Khmer text and fonts"],
        why: "Structure first, beauty second. When the HTML describes the page honestly the styling becomes easy — and most of your users are on a phone, so that is the size you design for.",
        make: "A one-page site about your home province, in Khmer and English.",
      },
      {
        title: "Make it move, then store it",
        when: "Months 4–8",
        learn: ["JavaScript", "Forms and buttons", "SQL and a database"],
        why: "The moment a page reacts to a person it stops being a document and becomes a program. Then comes the database — data outlives code, so design the tables carefully and everything above gets simpler.",
        make: "A page that saves and lists real records.",
      },
      {
        title: "Use a real tool and ship it",
        when: "Months 9–14",
        learn: ["React or Laravel", "Login and passwords", "Putting it online"],
        why: "A server is where your logic meets strangers. Assume every request is a mistake or an attack until you have checked it — that habit is most of web security.",
        make: "A small shop or booking site, online, that a stranger can use.",
      },
    ],
    searchFor: ["Web Developer", "Frontend Developer", "Backend Developer", "Software Engineer"],
    links: [
      { label: "freeCodeCamp", href: "https://www.freecodecamp.org/learn", note: "Free, in the browser. Best place to start.", external: true },
      { label: "The Odin Project", href: "https://www.theodinproject.com/", note: "Free full course. Follow it in order.", external: true },
      { label: "SQLBolt", href: "https://sqlbolt.com/", note: "Learn SQL in one weekend. Free.", external: true },
      { label: "Introduction to IT", href: "/lecture", note: "Web Technology chapter — how the web works." },
    ],
  },
  {
    id: "mobile",
    title: "Build phone apps",
    jobName: "Mobile Developer",
    jobNameKm: "អ្នកអភិវឌ្ឍន៍កម្មវិធីទូរស័ព្ទ",
    what: "You build the apps people keep on their phone and open every day.",
    demand: "High",
    sectors: ["banking", "commerce", "government"],
    bigIdea:
      "A phone is a small computer with a weak network and a limited battery. Almost every rule of good app design comes from those two facts: show something immediately, ask the network as little as possible, and never lose the user's work.",
    likeThisIf: [
      "Your phone is the computer you use most",
      "You want friends and family to actually use what you made",
    ],
    stuck:
      "Starting an app with twenty screens. One screen that works, is published, and that your mother can use teaches you more than a beautiful design that never ships.",
    market: {
      hiring:
        "Banks and e-wallet companies shipping their own apps, delivery and ride-hailing firms, and agencies building apps for schools, clinics and government services. Flutter is the framework employers in Phnom Penh ask for most.",
      policy:
        "Digital Citizens. Cambodians reach the internet through phones far more than through desktops, so a public service that is not on a phone has not really launched.",
      edge:
        "Make it work on a cheap Android phone on a weak connection. Test on a low-end device, not the emulator — that is the phone most of your users are actually holding, in a lift or on a bus.",
    },
    steps: [
      {
        title: "One language, one screen",
        when: "First 3 months",
        learn: ["Dart", "Flutter on your computer", "One screen with a button"],
        why: "Get a real app running on your own phone in week one. Seeing your name on your home screen is the motivation that carries you through the boring parts.",
        make: "A tip or loan calculator app on your own phone.",
      },
      {
        title: "Screens and data",
        when: "Months 4–7",
        learn: ["Lists and images", "Moving between screens", "Forms and validation"],
        why: "Nearly every app is a list that opens a detail page. Build that pattern well once and you have built half of every app you will ever be paid for.",
        make: "A Khmer food recipe app with a list and a detail page.",
      },
      {
        title: "Real data, offline, published",
        when: "Months 8–12",
        learn: ["Calling an API", "Saving data on the phone", "Working without internet"],
        why: "In Cambodia the network drops. An app that still opens and shows yesterday's data is the difference between a demo and a product.",
        make: "One app published on the Play Store.",
      },
    ],
    searchFor: ["Mobile Developer", "Flutter Developer", "Android Developer", "iOS Developer"],
    links: [
      { label: "Flutter", href: "https://flutter.dev/learn", note: "One app for Android and iPhone.", external: true },
      { label: "Android courses", href: "https://developer.android.com/courses", note: "Google's own free training.", external: true },
      { label: "Introduction to IT", href: "/lecture", note: "Software chapter — what a phone runs." },
    ],
  },
  {
    id: "data",
    title: "Work with data and AI",
    jobName: "Data Analyst, then AI Engineer",
    jobNameKm: "អ្នកវិភាគទិន្នន័យ និងបញ្ញាសិប្បនិម្មិត",
    what: "You find answers in numbers, then teach computers to predict.",
    demand: "High in banking",
    sectors: ["banking", "ngo", "government", "telecom"],
    bigIdea:
      "Data cannot speak. It only answers the question you asked, so a sharp question beats a clever model every time. And prediction is nothing mystical: it is a pattern you measured yesterday, used again today — which is exactly why it fails when the world changes.",
    likeThisIf: [
      "You like numbers and finding patterns",
      "You can explain a number to someone who is not technical",
    ],
    stuck:
      "Running to AI before Excel and SQL. In a real job most of the work is finding, cleaning and counting the data. Do that well and you are already useful.",
    market: {
      hiring:
        "Banks and MFIs for credit scoring, fraud and National Bank reporting; telecoms; the larger NGOs and development agencies, where reporting is a contractual obligation; ministries building their own dashboards; and the bigger retail and garment groups.",
      policy:
        "Digital Government. CamDX, the national data exchange, lets ministries pass data between systems — and shared data is useless until somebody can read it.",
      edge:
        "Khmer data is messy: mixed scripts, inconsistent province spellings, dates in several formats, names with no standard transliteration. An analyst who can clean Cambodian data is worth more here than one who knows another model.",
    },
    steps: [
      {
        title: "Excel and charts",
        when: "First 2 months",
        learn: ["Formulas", "Average, percent, pivot tables", "Choosing the right chart"],
        why: "Your job is to be understood, not to look clever. A chart a manager reads correctly in five seconds is worth more than a model nobody trusts.",
        make: "A clean monthly report with three charts.",
      },
      {
        title: "Ask the database",
        when: "Months 3–5",
        learn: ["SQL questions", "Joining tables", "Counting and grouping"],
        why: "The real data is never in a tidy spreadsheet — it is in a database someone else designed. SQL is how you go and get it without asking permission.",
        make: "Ten business questions answered with ten queries.",
      },
      {
        title: "Python, then prediction",
        when: "Months 6–14",
        learn: ["Python", "Cleaning messy data", "A first model, honestly measured"],
        why: "Always ask how often your model is wrong, not just how often it is right. A number with an honest error is science; a number without one is decoration.",
        make: "A short report predicting rice prices or loan defaults.",
      },
    ],
    searchFor: ["Data Analyst", "Business Analyst", "MIS Officer", "Data Engineer", "AI Engineer"],
    links: [
      { label: "Kaggle Learn", href: "https://www.kaggle.com/learn", note: "Short free lessons in the browser.", external: true },
      { label: "SQLBolt", href: "https://sqlbolt.com/", note: "Free SQL practice.", external: true },
    ],
  },
  {
    id: "design",
    title: "Design how it looks and works",
    jobName: "Graphic & UI/UX Designer",
    jobNameKm: "អ្នករចនាក្រាហ្វិក",
    what: "You decide how an app, a page or a poster should look and behave before anyone builds it.",
    demand: "Steady",
    sectors: ["commerce", "banking", "ngo"],
    bigIdea:
      "Design is not decoration, it is deciding. Every choice you make removes a question the user would otherwise have to answer. And it is cheap to change on paper and expensive to change in code — which is the entire reason your job exists.",
    likeThisIf: [
      "You notice immediately when something looks or feels wrong",
      "You would rather solve the problem than write the code",
    ],
    stuck:
      "Making things pretty without asking what the user is trying to do. A beautiful screen that hides the button people need is a failed design, however good the portfolio shot looks.",
    market: {
      hiring:
        "Agencies and e-commerce brands first, then banks and e-wallets building app screens, NGOs needing reports and campaign material, and almost any company with a Facebook page. Much of the early work is freelance and paid per job.",
      policy:
        "Digital Business and Digital Citizens. A service nobody can work out how to use has not really been digitised, whatever the policy document counts.",
      edge:
        "Khmer typography. Khmer script has taller line heights, different stacking, and far fewer good fonts than Latin. A designer who can set Khmer and English together in one layout, properly, is genuinely rare here.",
    },
    steps: [
      {
        title: "The eye",
        when: "First 2 months",
        learn: ["Layout and spacing", "Type and hierarchy", "Colour and contrast"],
        why: "Taste is trainable. Copy three designs you admire pixel for pixel; you will learn more about spacing in a week than a year of reading about it.",
        make: "Three posters and one redrawn Cambodian brand.",
      },
      {
        title: "The tool",
        when: "Months 3–5",
        learn: ["Figma", "Components and reuse", "Designing for a phone screen"],
        why: "A design system is just refusing to re-decide the same thing twice. Learn components early and your work gets faster and more consistent at the same time.",
        make: "A five-screen app design, phone-sized, in Figma.",
      },
      {
        title: "The user",
        when: "Months 6–10",
        learn: ["Asking users questions", "Testing a design on real people", "Handing files to developers"],
        why: "Watching one real person use your design teaches you more than ten opinions from designers. Then learn to hand over cleanly — a developer who can read your file will ask you back.",
        make: "One design tested on five people, with what you changed and why.",
      },
    ],
    searchFor: ["Graphic Designer", "UI/UX Designer", "Product Designer", "Creative Designer"],
    links: [
      { label: "Figma — learn design", href: "https://www.figma.com/resources/learn-design/", note: "Free lessons from the tool itself.", external: true },
      { label: "Material Design", href: "https://m3.material.io/", note: "Google's rules for phone screens.", external: true },
      { label: "Khmer fonts — Google Fonts", href: "https://fonts.google.com/?subset=khmer", note: "Free Khmer typefaces that work on the web.", external: true },
    ],
  },
  {
    id: "robotics",
    title: "Build machines that sense and move",
    jobName: "Robotics / IoT & Automation",
    jobNameKm: "មនុស្សយន្ត និងប្រព័ន្ធស្វ័យប្រវត្តិ",
    what: "You program small computers that read sensors and control motors, lights and machines.",
    demand: "Small but growing",
    sectors: ["industry", "education", "telecom"],
    bigIdea:
      "A robot is a loop: sense, decide, act, repeat. Everything else is detail. Once you can write that loop on a five-dollar board, the same thinking scales from a classroom line-follower to a factory production line.",
    likeThisIf: [
      "You like building things you can hold, not only screens",
      "You are patient when something works nine times out of ten",
    ],
    stuck:
      "Buying an expensive kit and waiting for it. A ten-dollar microcontroller, three sensors, and a problem in your own house will teach you more than any kit sitting unopened.",
    market: {
      hiring:
        "This is the smallest market on this page, and you should know that before you choose it. Where it exists: factory automation and maintenance in garment and manufacturing plants, agri-tech and irrigation projects, universities and STEM training centres, and equipment-monitoring work at telecoms.",
      policy:
        "The Technology priority in the Pentagonal Strategy, and the Fourth Industrial Revolution language in the national framework. Policy ambition is well ahead of today's job adverts — plan for the gap.",
      edge:
        "Pair it with something that already hires. Robotics plus networking, or robotics plus teaching at a STEM centre, makes you employable now while the automation market grows into your skills.",
    },
    steps: [
      {
        title: "A board and a blink",
        when: "First 3 months",
        learn: ["Arduino or ESP32", "Basic electronics and wiring", "Reading a sensor"],
        why: "The first time a light blinks because of a line you wrote, the whole field stops being abstract. Start with one board, one sensor, one output.",
        make: "A sensor that measures something in your house and shows it.",
      },
      {
        title: "Sense, decide, act",
        when: "Months 4–8",
        learn: ["Motors and control", "C or Python on a microcontroller", "Putting a device on Wi-Fi"],
        why: "A device that only works on your desk is a toy. Once it reports over Wi-Fi it becomes a system, and systems are what people pay for.",
        make: "A small robot or a Wi-Fi monitor that reports to a web page.",
      },
      {
        title: "Make it reliable",
        when: "Months 9–14",
        learn: ["Power and enclosures", "Handling failure and restarts", "Logging what went wrong"],
        why: "In a factory or a field, your device will lose power, overheat, and be ignored for months. Designing for that is the difference between a project and a product.",
        make: "One device that runs unattended for a month and logs its own faults.",
      },
    ],
    searchFor: ["Automation Technician", "IoT Engineer", "Maintenance Engineer", "STEM Instructor"],
    links: [
      { label: "Arduino — getting started", href: "https://docs.arduino.cc/learn/", note: "Official beginner guides.", external: true },
      { label: "Raspberry Pi projects", href: "https://projects.raspberrypi.org/en", note: "Free step-by-step projects.", external: true },
      { label: "Introduction to IT", href: "/lecture", note: "Hardware chapter — what is inside a board." },
    ],
  },
  {
    id: "teaching",
    title: "Teach IT",
    jobName: "IT Teacher / Trainer",
    jobNameKm: "គ្រូបង្រៀន IT",
    what: "You teach computing in a school, university or training centre.",
    demand: "Steady, often part-time",
    sectors: ["education", "ngo", "government"],
    bigIdea:
      "You do not understand something until you can explain it to someone who does not. Teaching is the fastest way to find the holes in your own knowledge — which is why many of the best engineers here taught first, and why plenty keep teaching alongside the job.",
    likeThisIf: [
      "People already come to you to have things explained",
      "You are patient, and you remember what it felt like not to know",
    ],
    stuck:
      "Teaching the tool instead of the idea. Students who memorised one version of one program are stranded when it changes. Teach why it works and they can learn the next tool alone.",
    market: {
      hiring:
        "Universities and high schools, vocational and TVET centres, private computer schools, and NGO training programmes. Many positions are part-time or by the hour, which is why so many people here teach alongside an industry job rather than instead of one.",
      policy:
        "Pentagon 1 of the Pentagonal Strategy — human capital and technical skills training — and the Digital Citizens pillar. The country's whole digital plan depends on having enough teachers, and it does not yet.",
      edge:
        "Teach in Khmer with the English terms kept alongside. Students need the Khmer explanation to understand it and the English term to search for it later. Teachers who do both are the ones students recommend.",
    },
    steps: [
      {
        title: "Know one area properly",
        when: "First 6 months",
        learn: ["Pick one path above", "Build real things in it", "Keep notes as you learn"],
        why: "You cannot teach from one chapter ahead of the class. Choose a path on this page, work it honestly, and your teaching material writes itself out of your own notes.",
        make: "A portfolio in one area, plus the notes you made learning it.",
      },
      {
        title: "Learn to explain",
        when: "Months 7–10",
        learn: ["Explaining with pictures", "Khmer and English terms together", "Setting exercises, not lectures"],
        why: "A lesson is not what you said, it is what they can now do. Design every session backwards from the thing the student will make by the end of it.",
        make: "One lesson, taught to five people, then rewritten after their questions.",
      },
      {
        title: "Teach, then qualify",
        when: "Months 11–18",
        learn: ["Volunteer or part-time teaching", "Assessment and grading", "A teaching or technical certificate"],
        why: "Start with a free workshop at a local school — you will have experience, references and material before anyone asks for a qualification.",
        make: "A short course of your own, taught once end to end.",
      },
    ],
    searchFor: ["IT Teacher", "IT Lecturer", "IT Trainer", "STEM Instructor", "Teaching Assistant"],
    links: [
      { label: "Introduction to IT", href: "/lecture", note: "Our course — use it as teaching material." },
      { label: "CS Unplugged", href: "https://www.csunplugged.org/", note: "Teach computing with no computers.", external: true },
      { label: "Cambodia Academy of Digital Technology", href: "https://cadt.edu.kh/", note: "Where many IT teachers qualify.", external: true },
    ],
  },
];

/* ── The national plan behind these jobs ────────────────────── */
//
// Cambodia's digital policy is public, dated, and specific about which
// skills it needs. Students should read it: it is the clearest forecast
// of where IT hiring goes next, written by the people doing the hiring.
// Every figure below is from the government sources linked here.

export const NATIONAL_PLAN_INTRO =
  "These six jobs are not guesses. The government has published what it intends to build between now and 2035, which tells you what it will need people for. Here is that plan in short.";

export const NATIONAL_PLAN: {
  label: string;
  period: string;
  title: string;
  titleKm: string;
  what: string;
  meansForYou: string;
  link: RoadmapLink;
}[] = [
  {
    label: "Framework",
    period: "2021 \u2013 2035",
    title: "Digital Economy and Society Policy Framework",
    titleKm: "\u1780\u17d2\u179a\u1794\u1781\u17d0\u178e\u17d2\u178c\u1782\u17c4\u179b\u1793\u1799\u17c4\u1794\u17b6\u1799\u179f\u17a2\u1782\u178f\u17b7\u1793\u17b7\u1784\u179f\u17c1\u178a\u17d2\u178b\u1780\u17b7\u1785\u17d2\u1785\u178a\u17b7\u1787\u17b7\u1790\u179b",
    what:
      "Adopted June 2021. Three pillars \u2014 digital citizens, digital government, digital business \u2014 standing on two foundations, digital infrastructure and digital trust. 139 policy measures in total.",
    meansForYou:
      "Find your path's pillar below. That pillar is the budget line your future job is paid from.",
    link: {
      label: "Read the framework (PDF, English)",
      href: "https://asset.cambodia.gov.kh/mptc/media/EN-Policy-Framework-of-Digital-Economy-and-Society.pdf",
      note: "Official MPTC publication.",
      external: true,
    },
  },
  {
    label: "Government",
    period: "2022 \u2013 2035",
    title: "Digital Government Policy",
    titleKm: "\u1782\u17c4\u179b\u1793\u1799\u17c4\u1794\u17b6\u1799\u179a\u178a\u17d2\u178b\u17b6\u1797\u17b7\u1794\u17b6\u179b\u178a\u17b7\u1787\u17b7\u1790\u179b",
    what:
      "10 strategies and 83 priority actions to move public services online. CamDX, the national data exchange, is how ministries pass data between systems.",
    meansForYou:
      "Ministries are becoming software employers. Government IT is steady work and, for data and security people, some of the largest systems in the country.",
    link: {
      label: "Read the policy (PDF, English)",
      href: "https://asset.cambodia.gov.kh/mptc/media/Cambodia_Digital_Government_Policy_2022_2035_English.pdf",
      note: "Official MPTC publication.",
      external: true,
    },
  },
  {
    label: "Strategy",
    period: "2023 \u2013 2028",
    title: "Pentagonal Strategy \u2014 Phase I",
    titleKm: "\u1799\u17bb\u1791\u17d2\u1792\u179f\u17b6\u179f\u17d2\u178f\u17d2\u179a\u1794\u1789\u17d2\u1785\u1780\u17c4\u178e \u2014 \u178a\u17c6\u178e\u17b6\u1780\u17cb\u1780\u17b6\u179b\u1791\u17b8 \u17e1",
    what:
      "The government's five priorities for this mandate: People, Road, Water, Electricity and Technology. Technology means digital technology; People means human capital, including technical skills training.",
    meansForYou:
      "Scholarships and training places exist because of this. They are worth applying for even if you think you will not get one.",
    link: {
      label: "Pentagonal Strategy Phase I (PDF)",
      href: "https://pressocm.gov.kh/wp-content/uploads/2023/08/PM_COM_Pentagonal-Strategy-Phase1_EN-24-Aug-2023.pdf",
      note: "Official announcement, English.",
      external: true,
    },
  },
  {
    label: "Gap",
    period: "Now",
    title: "The law has not caught up yet",
    titleKm: "\u1785\u17d2\u1794\u17b6\u1794\u17cb\u1798\u17b7\u1793\u1791\u17b6\u1793\u17cb\u1794\u17b6\u1793\u17a2\u1793\u17bb\u1798\u17d0\u178f\u1793\u17c5\u17a1\u17be\u1799",
    what:
      "Cambodia has an E-Commerce Law (2019), but no enacted cybersecurity law and no personal data protection law \u2014 both are still in preparation.",
    meansForYou:
      "When those laws arrive, every bank, telecom and ministry will need people who understand them. Students who learn security and data handling now will be the ones already qualified.",
    link: {
      label: "Ministry of Post and Telecommunications",
      href: "https://mptc.gov.kh/en/",
      note: "Where these announcements are published.",
      external: true,
    },
  },
];

/* ── Studying and funding it in Cambodia ────────────────────── */

export const STUDY_HERE: {
  emoji: string;
  name: string;
  what: string;
  link: RoadmapLink;
}[] = [
  {
    emoji: "\U0001F3DB\uFE0F",
    name: "Cambodia Academy of Digital Technology (CADT)",
    what:
      "The state digital-technology academy under MPTC, formed out of NIPTICT in 2021. Degree programmes in software, data, networks and cybersecurity, and the main host of the government's digital scholarships.",
    link: { label: "cadt.edu.kh", href: "https://cadt.edu.kh/", note: "Programmes and admissions.", external: true },
  },
  {
    emoji: "\U0001F393",
    name: "Techo Digital Talent scholarships",
    what:
      "Government-funded degree scholarships in digital technology, announced yearly by MPTC \u2014 500 bachelor's places were offered for the 2025\u201326 intake, plus master's places at CADT. Watch for the annual notice.",
    link: { label: "MPTC announcements", href: "https://mptc.gov.kh/en/", note: "Scholarship notices appear here.", external: true },
  },
  {
    emoji: "\U0001F680",
    name: "Techo Startup Center",
    what:
      "Launched by the government in 2019 to back young founders: incubation, competitions and funding. The route to take if you would rather build your own product than join a company.",
    link: { label: "techostartup.center", href: "https://techostartup.center/", note: "Programmes for founders.", external: true },
  },
];

/* ── Other IT jobs, in one line each ────────────────────────── */

export const OTHER_JOBS: { title: string; what: string; link: RoadmapLink }[] = [
  {
    title: "Software Tester (QA)",
    what: "You try to break the app on purpose, so customers never do it by accident. A careful, well-paid way into programming, and banks here hire for it.",
    link: { label: "Tester roadmap", href: "https://roadmap.sh/qa", note: "What to learn, in order.", external: true },
  },
  {
    title: "Cloud / DevOps Engineer",
    what: "You keep the servers running and make releases boring. Almost always a second job, after web development or network administration.",
    link: { label: "DevOps roadmap", href: "https://roadmap.sh/devops", note: "Come back to this later.", external: true },
  },
  {
    title: "Database Administrator",
    what: "You look after the database a bank or ministry depends on: backups, performance, recovery. Narrow, serious, and paid accordingly.",
    link: { label: "SQLBolt", href: "https://sqlbolt.com/", note: "Start with SQL, then specialise.", external: true },
  },
  {
    title: "Business Analyst / IT Project Officer",
    what: "You sit between the business and the developers and turn what people want into what gets built. Banks and ministries hire more of these than students expect.",
    link: { label: "Introduction to IT", href: "/lecture", note: "The whole course is the vocabulary for this." },
  },
];

/* ── Four tips, whatever path you pick ──────────────────────── */

export const TIPS: { title: string; text: string }[] = [
  {
    title: "One path, six months",
    text: "Switching every month leaves you a beginner at six things. Give one path six honest months, then judge it.",
  },
  {
    title: "Finish things",
    text: "A small finished project proves more than a long unfinished course. Finishing is itself the skill employers are buying.",
  },
  {
    title: "Little and often",
    text: "One hour a day beats eight hours on Sunday. Skills grow from repetition, not from heroic weekends.",
  },
  {
    title: "Apply early",
    text: "Junior adverts here are wish lists, not requirements. If you match half, apply — interviews will tell you what to learn next.",
  },
];

/* ── Where the jobs are posted ──────────────────────────────── */

export const JOB_SITES: RoadmapLink[] = [
  { label: "LinkedIn Jobs", href: "https://www.linkedin.com/jobs/", note: "Banks, telecoms and the bigger employers.", external: true },
  { label: "JobNet Cambodia", href: "https://www.jobnet.com.kh/", note: "Strongest board for developer roles.", external: true },
  { label: "Bong Thom", href: "https://www.bongthom.com/", note: "NGOs and office IT. Check it weekly.", external: true },
  { label: "CamHR", href: "https://www.camhr.com/", note: "Big general board, many Khmer listings.", external: true },
  { label: "Khmer24 — IT jobs", href: "https://www.khmer24.com/c-jobs-information-technology.html", note: "Smaller firms and provincial work.", external: true },
];
