// Lesson content: bilingual (English–Khmer) key terms with teachable detail.
// Data-only (no React). Ships to the browser, so it must never hold answer
// keys: the chapter quiz questions live in lib/question-bank.ts (server-only).

export type Term = {
  en: string;
  km: string;
  /** Visual emoji shown in the term card and the modal. */
  icon: string;
  /** One or two teachable sentences the professor can read aloud. */
  detail: string;
};

export type Lesson = {
  chapterNumber: string;
  chapterTitle: string;
  chapterTitleKm: string;
  terms: Term[];
};

/* ─────────────────────────────────────────────────────────────────
 * Chapter 1 — Welcome & Introduction
 * ────────────────────────────────────────────────────────────── */

const WELCOME: Lesson = {
  chapterNumber: "1",
  chapterTitle: "Welcome & Introduction",
  chapterTitleKm: "សូមស្វាគមន៍ និង សេចក្តីផ្តើម",
  terms: [
    { en: "Information Technology (IT)", km: "បច្ចេកវិទ្យាព័ត៌មាន", icon: "💡", detail: "Everything that uses computers and networks to store, send, or work with information." },
    { en: "Computer", km: "កុំព្យូទ័រ", icon: "💻", detail: "A machine that follows instructions to take input, do work, and give back an answer." },
    { en: "Hardware", km: "ផ្នែករឹង", icon: "⚙️", detail: "The parts of a computer you can TOUCH — CPU, screen, keyboard, mouse, cables." },
    { en: "Software", km: "ផ្នែកទន់", icon: "🪄", detail: "The instructions a computer follows — apps, games, operating systems, websites." },
    { en: "Data", km: "ទិន្នន័យ", icon: "🔢", detail: "Raw facts and numbers a computer works with — like 42, or the letter 'A'." },
    { en: "Information", km: "ព័ត៌មាន", icon: "📖", detail: "Data organised so it makes sense — like 'It is 42°C in Phnom Penh today.'" },
    { en: "User", km: "អ្នកប្រើប្រាស់", icon: "🙋", detail: "That's YOU — the person using the computer." },
    { en: "Digital", km: "ឌីជីថល", icon: "🔟", detail: "Made of 0s and 1s. Computers only truly understand these two numbers." },
    { en: "Input", km: "ធាតុចូល", icon: "⌨️", detail: "What you send TO the computer — typing, clicking, tapping, speaking." },
    { en: "Output", km: "ធាតុចេញ", icon: "🖨️", detail: "What the computer gives BACK — pictures on screen, sound, printed paper." },
    { en: "Program", km: "កម្មវិធី", icon: "📦", detail: "A set of instructions that tells the computer what to do." },
    { en: "Internet", km: "អ៊ីនធឺណិត", icon: "🌐", detail: "A giant global network connecting billions of computers together." },
  ],
};

/* ─────────────────────────────────────────────────────────────────
 * Chapter 2 — Hardware
 * ────────────────────────────────────────────────────────────── */

const HARDWARE: Lesson = {
  chapterNumber: "2",
  chapterTitle: "Computer Hardware",
  chapterTitleKm: "ផ្នែករឹងកុំព្យូទ័រ",
  terms: [
    { en: "Hardware", km: "ផ្នែករឹង", icon: "⚙️", detail: "Every physical part of a computer — the things you can touch." },
    { en: "Processor (CPU)", km: "អង្គដំណើរការកណ្ដាល", icon: "🧠", detail: "The BRAIN of the computer. Runs billions of tiny steps every second." },
    { en: "GPU", km: "អង្គដំណើរការក្រាហ្វិក", icon: "🎮", detail: "Graphics chip. Handles pictures, videos, games, and modern AI." },
    { en: "Storage", km: "ការផ្ទុកទិន្នន័យ", icon: "💾", detail: "Where files live permanently — even when power is off." },
    { en: "Hard Disk (HDD)", km: "ថាសរឹង", icon: "🌀", detail: "Old-style storage with spinning metal platters. Cheap and big, but slow." },
    { en: "Solid State Drive (SSD)", km: "ថាសរឹងស្តាតូ", icon: "⚡", detail: "Modern flash storage. Much faster than HDD, no moving parts." },
    { en: "RAM", km: "អង្គចងចាំចៃដន្យ", icon: "🧮", detail: "Short-term memory. Holds what you are using RIGHT NOW. Forgets when power is off." },
    { en: "ROM", km: "អង្គចងចាំតែអាន", icon: "🔒", detail: "Permanent, read-only memory. Keeps startup instructions safe forever." },
    { en: "Cache", km: "ឃ្លាំងសម្ងាត់", icon: "🏎️", detail: "Tiny, super-fast memory inside the CPU. The CPU's own private notepad." },
    { en: "Motherboard", km: "ផ្ទាំងគោល", icon: "🧩", detail: "The main green board. Every part plugs into it and talks through it." },
    { en: "BIOS", km: "BIOS", icon: "🔌", detail: "The tiny program that wakes the computer up when you press power." },
    { en: "CMOS Battery", km: "ថ្ម CMOS", icon: "🔋", detail: "A coin-sized battery. Keeps the clock and BIOS settings alive when unplugged." },
    { en: "Clock Speed", km: "ល្បឿននាឡិកា", icon: "⏱️", detail: "How fast the CPU thinks — measured in GHz (billions per second)." },
    { en: "Port", km: "ច្រកភ្ជាប់", icon: "🔌", detail: "A hole on the computer where you plug things in — USB, HDMI, headphones." },
  ],
};

/* ─────────────────────────────────────────────────────────────────
 * Chapter 3 — Software
 * ────────────────────────────────────────────────────────────── */

const SOFTWARE: Lesson = {
  chapterNumber: "3",
  chapterTitle: "Software Fundamentals",
  chapterTitleKm: "មូលដ្ឋានផ្នែកទន់",
  terms: [
    { en: "Software", km: "ផ្នែកទន់", icon: "🪄", detail: "The instructions that make a computer do useful things." },
    { en: "Program", km: "កម្មវិធី", icon: "📦", detail: "A set of instructions written by a programmer." },
    { en: "Operating System (OS)", km: "ប្រព័ន្ធប្រតិបត្តិការ", icon: "🖥️", detail: "The main software that runs the computer — Windows, macOS, Linux, Android, iOS, HarmonyOS, ChromeOS, KaiOS." },
    { en: "Application", km: "កម្មវិធីប្រើប្រាស់", icon: "🎯", detail: "A program you actively use — browser, game, chat app, word processor." },
    { en: "File", km: "ឯកសារ", icon: "📄", detail: "A container for information saved on the computer — a photo, a song, a document." },
    { en: "Folder", km: "ថតឯកសារ", icon: "📁", detail: "A drawer that groups related files together." },
    { en: "Install", km: "ដំឡើង", icon: "⬇️", detail: "Add an app to your computer so you can use it." },
    { en: "Uninstall", km: "លុបចេញ", icon: "🗑️", detail: "Cleanly remove an app you don't want any more." },
    { en: "Update", km: "ធ្វើបច្ចុប្បន្នភាព", icon: "🔄", detail: "Newer version of an app that fixes bugs and closes security holes." },
    { en: "Open-source", km: "កូដបើកចំហ", icon: "🔓", detail: "Software whose recipe is free for anyone to read, change, and share." },
    { en: "License", km: "អាជ្ញាបណ្ណ", icon: "📜", detail: "The rules that say how you are allowed to use the software." },
    { en: "Kernel", km: "ខួរប្រព័ន្ធ", icon: "🌰", detail: "The innermost heart of an OS. Talks directly to the hardware." },
  ],
};

/* ─────────────────────────────────────────────────────────────────
 * Chapter 4 — Networking & Internet
 * ────────────────────────────────────────────────────────────── */

const NETWORKING: Lesson = {
  chapterNumber: "4",
  chapterTitle: "Networking & Internet",
  chapterTitleKm: "បណ្តាញ និង អ៊ីនធឺណិត",
  terms: [
    { en: "Network", km: "បណ្តាញ", icon: "🕸️", detail: "Any group of computers that can share information with each other." },
    { en: "Internet", km: "អ៊ីនធឺណិត", icon: "🌐", detail: "The biggest network in the world — billions of computers connected." },
    { en: "LAN", km: "បណ្តាញតំបន់មូលដ្ឋាន", icon: "🏢", detail: "Local Area Network — one building or one classroom." },
    { en: "WAN", km: "បណ្តាញធំទូលាយ", icon: "🌍", detail: "Wide Area Network — covers cities, countries, or the whole world." },
    { en: "IP Address", km: "អាសយដ្ឋាន IP", icon: "🏠", detail: "The address of your device on a network. Example: 192.168.1.10" },
    { en: "MAC Address", km: "អាសយដ្ឋាន MAC", icon: "🆔", detail: "The permanent factory ID of a network card. Never changes." },
    { en: "Router", km: "រ៉ោតទ័រ", icon: "📡", detail: "Directs traffic between DIFFERENT networks — e.g. home ↔ internet." },
    { en: "Switch", km: "ស្វីច", icon: "🔀", detail: "Connects devices INSIDE one network — like computers in a school lab." },
    { en: "Port", km: "ច្រក", icon: "🚪", detail: "A numbered door on a computer. Different doors lead to different services." },
    { en: "Protocol", km: "ពិធីការ", icon: "🤝", detail: "The rules two computers agree on so they can understand each other." },
    { en: "Bandwidth", km: "បំពង់ទ្រនាប់", icon: "🚿", detail: "How much data your connection can carry per second. Fatter pipe = more speed." },
    { en: "VPN", km: "បណ្តាញឯកជននិម្មិត", icon: "🕶️", detail: "A secret encrypted tunnel through the internet. Hides where you are." },
    { en: "Cloud", km: "ពពក", icon: "☁️", detail: "Renting computers over the internet instead of owning them." },
    { en: "Ping", km: "ការសាកសួរ", icon: "📶", detail: "A small message asking 'are you there?' — measures speed and reach." },
  ],
};

/* ─────────────────────────────────────────────────────────────────
 * Chapter 5 — Web Technology
 * ────────────────────────────────────────────────────────────── */

const WEB: Lesson = {
  chapterNumber: "5",
  chapterTitle: "Web Technology",
  chapterTitleKm: "បច្ចេកវិទ្យាវេប",
  terms: [
    { en: "Website", km: "គេហទំព័រ", icon: "🌐", detail: "A collection of web pages living together at one address." },
    { en: "Web Page", km: "ទំព័រវេប", icon: "📄", detail: "A single page on a website — like one page in a book." },
    { en: "Browser", km: "កម្មវិធីរុករក", icon: "🧭", detail: "The app you use to view websites — Chrome, Safari, Firefox, Edge." },
    { en: "HTML", km: "HTML", icon: "🧱", detail: "The language that gives a page its STRUCTURE — headings, paragraphs, images." },
    { en: "CSS", km: "CSS", icon: "🎨", detail: "The language that gives a page its LOOK — colors, spacing, fonts." },
    { en: "JavaScript", km: "JavaScript", icon: "✨", detail: "The language that makes a page INTERACTIVE — buttons, forms, live updates." },
    { en: "Server", km: "ម៉ាស៊ីនមេ", icon: "🗄️", detail: "A powerful computer that sends web pages to visitors." },
    { en: "Client", km: "ម៉ាស៊ីនអតិថិជន", icon: "👤", detail: "Your device asking the server for a page." },
    { en: "Domain Name", km: "ឈ្មោះដែន", icon: "🏷️", detail: "The human-readable address of a website — like example.com." },
    { en: "Hosting", km: "សេវាទុកគេហទំព័រ", icon: "🏠", detail: "The service that stores a website's files and serves them online." },
    { en: "DNS", km: "ប្រព័ន្ធឈ្មោះដែន", icon: "📖", detail: "The phone book of the internet — turns names into IP addresses." },
    { en: "TCP/IP", km: "TCP/IP", icon: "📦", detail: "The two rules that make the internet work — packets and addresses." },
    { en: "TLD", km: "ដែនកម្រិតកំពូល", icon: "🔤", detail: "The last part of a domain — .com, .org, .kh, .edu." },
    { en: "HTTPS", km: "HTTPS", icon: "🔒", detail: "Secure HTTP. The padlock in the address bar means your data is encrypted." },
  ],
};

/* ─────────────────────────────────────────────────────────────────
 * Chapter 6 — Cybersecurity
 * ────────────────────────────────────────────────────────────── */

const SECURITY: Lesson = {
  chapterNumber: "6",
  chapterTitle: "Cybersecurity",
  chapterTitleKm: "សុវត្ថិភាពសាយប័រ",
  terms: [
    { en: "Cybersecurity", km: "សុវត្ថិភាពសាយប័រ", icon: "🛡️", detail: "Protecting people, data, and systems from digital attacks." },
    { en: "Hacking", km: "ការវាយចូល", icon: "⌨️", detail: "Making a system do something it wasn't designed for. Can be good or bad." },
    { en: "Hacker", km: "អ្នកវាយចូល", icon: "🎩", detail: "A person skilled at hacking. White hat = helper, Black hat = criminal." },
    { en: "Malware", km: "កម្មវិធីអាក្រក់", icon: "🦠", detail: "Any bad software — virus, worm, trojan, ransomware, spyware." },
    { en: "Virus", km: "មេរោគ", icon: "🧬", detail: "Malware that attaches to a program and spreads when the program runs." },
    { en: "Worm", km: "មេរោគដង្កូវ", icon: "🪱", detail: "Malware that copies itself across networks — no host program needed." },
    { en: "Trojan", km: "កម្មវិធីលួច", icon: "🐴", detail: "Malware that pretends to be a useful app but hides a bad payload." },
    { en: "Ransomware", km: "កម្មវិធីច្របាច់លុយ", icon: "💰", detail: "Malware that locks your files and demands money to unlock them." },
    { en: "Phishing", km: "ការនេសាទបោក", icon: "🎣", detail: "Fake emails or messages that trick you into giving up passwords." },
    { en: "Password", km: "ពាក្យសម្ងាត់", icon: "🔑", detail: "The secret string that proves you are you. Make it long and unique." },
    { en: "Firewall", km: "ជញ្ជាំងភ្លើង", icon: "🧱", detail: "A filter that blocks unwanted network traffic — a wall for your computer." },
    { en: "Encryption", km: "ការសម្ងាត់", icon: "🔐", detail: "Scrambling data so only the right person with the key can read it." },
    { en: "Backup", km: "ការចម្លងសម្រុះ", icon: "💾", detail: "A safety copy of your data — the only real cure for ransomware." },
    { en: "Two-Factor Auth (2FA)", km: "ការផ្ទៀងផ្ទាត់ពីរជាន់", icon: "🔒", detail: "Extra proof of identity — password + code from your phone." },
    { en: "Backdoor", km: "ទ្វារក្រោយ", icon: "🚪", detail: "A secret way in that an attacker leaves behind. In 2021 someone tried to hide one inside the PHP language itself." },
    { en: "Zero-day", km: "ចន្លោះមិនទាន់ជួសជុល", icon: "🕳️", detail: "A hole nobody has fixed yet, so no update can protect you. MOVEit 2023 was a zero-day that hit ~2,700 companies." },
    { en: "Patch", km: "បំណះកម្មវិធី", icon: "🩹", detail: "A small update that closes a known hole. Most big hacks use holes that were already patched — on other people's computers." },
    { en: "Supply Chain Attack", km: "ការវាយលុកតាមខ្សែសង្វាក់ផ្គត់ផ្គង់", icon: "📦", detail: "Attacking the code or tool that thousands of others trust, instead of attacking each victim. One break-in, thousands of victims." },
    { en: "Hot Wallet", km: "កាបូបអនឡាញ", icon: "🔥", detail: "A crypto wallet kept online so payments go out instantly — and the first thing attackers empty. Binance lost $6.36B from one in Oct 2026." },
  ],
};

/* ─────────────────────────────────────────────────────────────────
 * Chapter 7 — Artificial Intelligence
 * ────────────────────────────────────────────────────────────── */

const AI: Lesson = {
  chapterNumber: "7",
  chapterTitle: "Artificial Intelligence",
  chapterTitleKm: "បញ្ញាសិប្បនិម្មិត",
  terms: [
    { en: "Artificial Intelligence", km: "បញ្ញាសិប្បនិម្មិត", icon: "🤖", detail: "Computers that do tasks we usually call 'intelligent' — read, write, see, decide." },
    { en: "Machine Learning", km: "ការរៀនរបស់ម៉ាស៊ីន", icon: "🎯", detail: "Instead of coding rules, we show the computer examples and it learns the pattern." },
    { en: "Deep Learning", km: "ការរៀនស៊ីជម្រៅ", icon: "🕸️", detail: "Machine learning built with many-layered neural networks. Powers today's biggest AI." },
    { en: "Neural Network", km: "បណ្តាញសរសៃប្រសាទ", icon: "🧠", detail: "Simple math cells connected together like neurons in a brain." },
    { en: "Algorithm", km: "ក្បួនដោះស្រាយ", icon: "📐", detail: "A step-by-step recipe for solving a problem." },
    { en: "Data", km: "ទិន្នន័យ", icon: "🔢", detail: "The examples we feed to an AI to teach it. More good data = smarter AI." },
    { en: "Model", km: "គំរូ", icon: "📊", detail: "The trained AI itself — what you get after showing it lots of examples." },
    { en: "Training", km: "ការបណ្ដុះបណ្ដាល", icon: "🏋️", detail: "The process of showing an AI examples so it learns." },
    { en: "NLP", km: "ដំណើរការភាសាធម្មជាតិ", icon: "💬", detail: "Natural Language Processing — teaching computers to read and write human languages." },
    { en: "Chatbot", km: "រ៉ូបូតឆាត", icon: "🗨️", detail: "An AI you can talk to — like ChatGPT, Claude, or Gemini." },
    { en: "Bias", km: "ភាពលំអៀង", icon: "⚖️", detail: "When AI makes unfair decisions because its training data was unfair." },
    { en: "Ethics", km: "ក្រមសីលធម៌", icon: "🕊️", detail: "The rules of right and wrong. AI is powerful — use it kindly." },
    { en: "Prompt", km: "សំណើ", icon: "❓", detail: "The question or request you type into an AI." },
    { en: "Computer Vision", km: "ការមើលឃើញរបស់កុំព្យូទ័រ", icon: "👁️", detail: "AI that understands images and video — face-unlock, medical scans, self-driving." },
  ],
};

/* ─────────────────────────────────────────────────────────────────
 * Chapter 8 — Conclusion & Final Review
 * ────────────────────────────────────────────────────────────── */

const CONCLUSION: Lesson = {
  chapterNumber: "8",
  chapterTitle: "Conclusion & Final Review",
  chapterTitleKm: "សេចក្តីសន្និដ្ឋាន និង ការពិនិត្យចុងក្រោយ",
  terms: [
    { en: "Digital Literacy", km: "អក្ខរកម្មឌីជីថល", icon: "📚", detail: "Being comfortable and safe using digital tools." },
    { en: "Critical Thinking", km: "គំនិតវិវេចនា", icon: "🤔", detail: "Asking 'is this true?' before believing what you see online." },
    { en: "Privacy", km: "ភាពឯកជន", icon: "🔒", detail: "The right to keep your personal information for yourself." },
    { en: "Netiquette", km: "សុជីវធម៌អ៊ីនធឺណិត", icon: "🙏", detail: "Being polite and kind when communicating online." },
    { en: "Career", km: "អាជីព", icon: "🎓", detail: "Your working life. IT skills open doors in almost every job today." },
    { en: "Innovation", km: "នវានុវត្តន៍", icon: "💡", detail: "Finding new and better ways to solve problems." },
    { en: "Certification", km: "វិញ្ញាបនប័ត្រ", icon: "🏆", detail: "An official document that proves you have completed a course." },
    { en: "Lifelong Learning", km: "ការសិក្សាពេញមួយជីវិត", icon: "♾️", detail: "Technology changes fast — keep learning your whole life." },
    { en: "Team Work", km: "ការងារជាក្រុម", icon: "🤝", detail: "IT projects almost always need people working together." },
    { en: "Problem Solving", km: "ការដោះស្រាយបញ្ហា", icon: "🧩", detail: "Breaking a big problem into small pieces you can handle." },
  ],
};

/* ─────────────────────────────────────────────────────────────────
 * Master export
 * ────────────────────────────────────────────────────────────── */


export const LESSONS: Record<string, Lesson> = {
  welcome: WELCOME,
  hardware: HARDWARE,
  software: SOFTWARE,
  networking: NETWORKING,
  web: WEB,
  security: SECURITY,
  ai: AI,
  conclusion: CONCLUSION,
};
