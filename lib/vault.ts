// ── PassionLens · Hidden Vault ──────────────────────────────────────────────
// Content cards + Root-Action scoring. Percentages are computed here but only
// ever surfaced after the 14-piece mirror is whole.

export type PassionKey = "create" | "analyze" | "connect" | "perform" | "build" | "care";

export interface PassionInfo {
  label: string;
  emoji: string;
  color: string;
  blurb: string;
  majors: string[];
  superpower: string;
  reframe: string;
  avoid: string[];
  projects: { title: string; desc: string; firstStep: string }[];
}

export interface Meme {
  id: string;
  kind: string;
  verb: PassionKey;
  title: string;
  caption: string;
  scene: string;
  tag: string;
  gradient: string;
}

export interface Probe {
  id: string;
  title: string;
  verb: PassionKey;
  levels: string[];
}

export interface VaultResult {
  top: { key: string; pct: number; info: PassionInfo }[];
  dominant: PassionInfo & { key: string };
}

// ── Content ────────────────────────────────────────────────────────────────

export const BATTERY_CHOICES = [
  "Drawing doodles",
  "Making edits / videos",
  "Watching one video… (forty later)",
  "Gaming",
  "Talking to someone",
  "Building something random",
  "Reading random wiki pages",
  "Music + staring at ceiling",
  "Literally nothing 🫠",
];

export const FREEZE_CHIPS = [
  "Doomscrolling",
  "Daydreaming",
  "Arguing online",
  "Making something",
  "Researching a random topic",
  "Talking to someone",
  "Procrastinating nicely",
  "Planning my whole life",
  "Staring at a wall",
];

export const MEMES: Meme[] = [
  {
    id: "m1", kind: "rabbit-hole", verb: "analyze",
    title: "The 3AM Wiki Spiral",
    caption: "Opened one link about ancient Rome. Closed my laptop knowing the migration patterns of Balkan birds.",
    scene: "🌀", tag: "MOOD", gradient: "from-indigo-500 via-violet-500 to-fuchsia-500",
  },
  {
    id: "m2", kind: "creation", verb: "create",
    title: "Blank Page, Full Vision",
    caption: "I can see the finished masterpiece perfectly in my head. Opening the file feels illegal though.",
    scene: "🎨", tag: "RELATABLE", gradient: "from-rose-500 via-pink-500 to-fuchsia-500",
  },
  {
    id: "m3", kind: "people", verb: "connect",
    title: "Reply-All Best Friend",
    caption: "Someone says 'I'm fine' and suddenly I've scheduled a full emotional debrief with snacks.",
    scene: "💬", tag: "IT'S ME", gradient: "from-emerald-500 via-teal-500 to-cyan-500",
  },
  {
    id: "m4", kind: "chaos", verb: "analyze",
    title: "The Tab Hoarder",
    caption: "47 tabs open. Each one is a personality I might become after I finish 'just one more' article.",
    scene: "🗂️", tag: "CALLED OUT", gradient: "from-amber-500 via-orange-500 to-rose-500",
  },
  {
    id: "m5", kind: "focus", verb: "create",
    title: "One Task, Six Hours",
    caption: "Everyone left at 5. I stayed — not because of deadline, but because the flow state had me hostage.",
    scene: "🎧", tag: "MOOD", gradient: "from-violet-600 via-purple-500 to-fuchsia-500",
  },
  {
    id: "m6", kind: "care", verb: "care",
    title: "The Group Therapist",
    caption: "My friends trauma-dump at midnight and I respond with a four-paragraph voice note and a playlist.",
    scene: "🫂", tag: "IT'S ME", gradient: "from-sky-500 via-blue-500 to-indigo-500",
  },
  {
    id: "m7", kind: "perform", verb: "perform",
    title: "Shower Concert Sold Out",
    caption: "Grammy speech rehearsed, towel-drop finale practiced, audience of one shampoo bottle.",
    scene: "🎤", tag: "RELATABLE", gradient: "from-fuchsia-500 via-pink-500 to-rose-500",
  },
  {
    id: "m8", kind: "building", verb: "build",
    title: "Duct Tape Engineer",
    caption: "My 'quick fix' has three popsicle sticks, one rubber band, and honestly it works better than the original.",
    scene: "🛠️", tag: "MOOD", gradient: "from-lime-500 via-emerald-500 to-teal-500",
  },
  {
    id: "m9", kind: "patterns", verb: "analyze",
    title: "Pattern Gremlin",
    caption: "I noticed everyone's coffee order changed on Tuesdays and now I can't unsee it. Send help.",
    scene: "🔍", tag: "CALLED OUT", gradient: "from-cyan-500 via-sky-500 to-blue-500",
  },
  {
    id: "m10", kind: "creation", verb: "create",
    title: "Edit It at 2% Battery",
    caption: "Laptop dying, deadline tomorrow, and THIS is when I decide the color grade must be perfect.",
    scene: "✂️", tag: "IT'S ME", gradient: "from-orange-500 via-amber-500 to-yellow-500",
  },
  {
    id: "m11", kind: "people", verb: "connect",
    title: "Voice Note Novelist",
    caption: "A friend texts 'quick question' and I send back a 6-minute audio saga with sound effects.",
    scene: "🎙️", tag: "RELATABLE", gradient: "from-teal-500 via-emerald-500 to-green-500",
  },
  {
    id: "m12", kind: "fixing", verb: "build",
    title: "Why Does This Exist Like That",
    caption: "I don't just use products — I mentally redesign them in the queue while everyone else scrolls.",
    scene: "⚙️", tag: "MOOD", gradient: "from-blue-600 via-indigo-500 to-violet-500",
  },
];

export const PROBES: Probe[] = [
  {
    id: "p1", title: "The 2AM Rabbit Hole", verb: "analyze",
    levels: [
      "You fell into a random research spiral this week. What was the topic?",
      "Did you keep notes, compare sources, or just 'one more search' forever?",
      "At any point — did you notice you were enjoying the figuring-it-out part more than the answer?",
    ],
  },
  {
    id: "p2", title: "The Argument You Keep Having", verb: "connect",
    levels: [
      "Is there a topic you'll debate with anyone, even strangers, even at 1% battery?",
      "When you argue, do you enjoy changing minds — or being understood?",
      "Ever ended an argument and felt… energized instead of drained?",
    ],
  },
  {
    id: "p3", title: "The Thing You'd Do for Free", verb: "create",
    levels: [
      "If school vanished for a month, what would your hands be doing by day 3?",
      "Who would you make it for — nobody, a few friends, or an audience?",
      "Would you still do it if nobody ever saw it or clapped?",
    ],
  },
  {
    id: "p4", title: "Your Role in the Group Chat", verb: "care",
    levels: [
      "When the chat explodes at midnight, what role do you naturally take?",
      "Do people come to you for answers, for comfort, or for chaos?",
      "Does holding everyone's feelings ever feel like a job you didn't apply for?",
    ],
  },
];

// ── Passion definitions ────────────────────────────────────────────────────

export const PASSIONS: Record<PassionKey, PassionInfo> = {
  analyze: {
    label: "Deep-Dive Analyst", emoji: "🔍", color: "#22d3ee",
    blurb: "You don't skim — you descend. Patterns, rabbit holes, 'but why though' is your native language.",
    majors: ["Data Science", "Research Psychology", "Economics", "Computer Science"],
    superpower: "Connecting dots nobody else noticed",
    reframe: "The 'useless' 2AM research spirals aren't wasted time — they're your brain running its favorite workout. You don't consume information, you interrogate it. That's the analyst's tell.",
    avoid: [
      "Roles that are pure data-entry with zero 'but why'",
      "Fields where curiosity is discouraged and only output is measured",
      "Anything where the answer is always 'that's just how it is'",
    ],
    projects: [
      { title: "Build a 'Question of the Day' newsletter", desc: "Pick one weird question a week, research it for 30 minutes, send a short answer to 5 friends.", firstStep: "Write your very first question down right now." },
      { title: "Reverse-engineer something you use daily", desc: "App, game, transit system — draw how it actually works and where it breaks.", firstStep: "Screenshot one screen that annoys you and ask 'why is it designed this way?'" },
      { title: "Start a comparison spreadsheet of your own opinions", desc: "Track a belief you hold and genuinely hunt for the strongest counter-argument once a week.", firstStep: "Pick one opinion and write the best case AGAINST it." },
    ],
  },
  create: {
    label: "Restless Maker", emoji: "🎨", color: "#f472b6",
    blurb: "Ideas arrive fully formed and unfinished. You'd rather make the messy version than talk about the perfect one.",
    majors: ["Design", "Film & Media", "Architecture", "Creative Writing"],
    superpower: "Turning 'what if' into 'look at this'",
    reframe: "Starting projects and abandoning them at 80% isn't flakiness — it's a maker's itch proving you ship beginnings. The draft in your head was never the point; making it real was.",
    avoid: [
      "Roles where 'final version' means one meeting and zero making",
      "Industries that reward polish over experimentation",
      "Jobs that never let you touch the actual craft",
    ],
    projects: [
      { title: "Ship one tiny thing this week", desc: "A 10-second edit, a doodle, a 4-line poem. Post it anywhere. Imperfect on purpose.", firstStep: "Open the app you already use and make one small thing in the next 10 minutes." },
      { title: "Start a 'done is beautiful' folder", desc: "Collect everything you finish — even ugly. Review it monthly to prove you complete things.", firstStep: "Create the folder and move one old finished piece into it." },
      { title: "Remix something you love", desc: "Take a meme format, song, scene or UI you admire and make your own version today.", firstStep: "Screenshot the thing you'd remix." },
    ],
  },
  connect: {
    label: "People Decoder", emoji: "💬", color: "#a78bfa",
    blurb: "You read rooms like open books. Conversation isn't small talk to you — it's material.",
    majors: ["Communication", "Sociology", "Marketing", "International Relations"],
    superpower: "Making people feel instantly understood",
    reframe: "Replaying conversations for hours isn't social anxiety alone — it's an analyst of people doing reps. You're studying the one subject that never stops updating: humans.",
    avoid: [
      "Roles with zero human contact and only spreadsheet contact",
      "Workplaces that treat empathy as 'soft' and therefore optional",
      "Careers where you must hide how much you actually notice",
    ],
    projects: [
      { title: "Conduct 3 'mini interviews'", desc: "Ask 3 people one deep question each this week and write down what surprised you.", firstStep: "Pick the first person and send the message: 'Can I ask you something real?'" },
      { title: "Start a voice-note club with 2 friends", desc: "One honest topic a day, replies encouraged. Study how differently people frame the same thing.", firstStep: "Send the invite to your two most thoughtful friends." },
      { title: "Map your own group dynamics", desc: "Draw who talks to whom, who calms whom — treat your friend group like a fascinating case study.", firstStep: "Sketch the map on any scrap of paper right now." },
    ],
  },
  perform: {
    label: "Spotlight Magnet", emoji: "🎤", color: "#fb923c",
    blurb: "You don't fill silence — you own it. Energy multiplies the moment someone is watching.",
    majors: ["Performing Arts", "Journalism", "Public Relations", "Education"],
    superpower: "Making attention feel like a gift, not a threat",
    reframe: "The shower concerts and mirror monologues aren't cringe — they're rehearsal. You're not vain for wanting the mic; your wiring charges in front of other people.",
    avoid: [
      "Back-office roles where your voice is literally never used",
      "Culture that confuses quiet with competent",
      "Work with no stage, no audience, no moment of 'watch this'",
    ],
    projects: [
      { title: "Post one 30-second talking-video", desc: "No filter, no script — just you explaining something you care about to your phone.", firstStep: "Record the first take now and post it without re-watching." },
      { title: "Host a tiny live session", desc: "A 15-minute Instagram/YouTube live on any topic — even 'rating my own snacks'.", firstStep: "Put a time on your calendar and tell one person you're doing it." },
      { title: "Join an open mic or debate club — this month", desc: "In-person energy hits different. One visit. No commitment beyond showing up.", firstStep: "Find the nearest open mic or school club and check their next date." },
    ],
  },
  build: {
    label: "Tinker Engineer", emoji: "🛠️", color: "#34d399",
    blurb: "You trust things more after you've taken them apart. If it works, you want to know why.",
    majors: ["Engineering", "Computer Science", "Industrial Design", "Robotics"],
    superpower: "Fixing what others only complain about",
    reframe: "The duct-tape fixes and mental redesigns in the checkout line aren't restless — that's engineering instinct. You can't see a system without imagining a better version.",
    avoid: [
      "Pure theory roles with nothing to touch or ship",
      "Places where 'good enough' is a sacred cow you're not allowed to poke",
      "Jobs far from the actual product and its real users",
    ],
    projects: [
      { title: "Automate one annoying personal task", desc: "A shortcut, a script, a rearranged desk — anything that saves you 5 minutes daily.", firstStep: "Write down the most annoying repeated task you did this week." },
      { title: "Break something old on purpose", desc: "Dead keyboard, broken toy, expired gadget — open it up, photograph the insides, learn one new thing.", firstStep: "Find one dead device in a drawer right now." },
      { title: "Build a 'better way' prototype", desc: "Sketch an app, tool or system that fixes your school/life annoyance. Paper counts.", firstStep: "Draw the very first screen or step on paper today." },
    ],
  },
  care: {
    label: "Quiet Anchor", emoji: "🫂", color: "#fbbf24",
    blurb: "People exhale around you. You notice the friend who went quiet in the group chat — always.",
    majors: ["Psychology", "Nursing & Health", "Education", "Social Work"],
    superpower: "Making people feel safe enough to be honest",
    reframe: "The midnight voice notes you answer, the moods you track for everyone — that's not people-pleasing, it's a skill most adults never develop. You're the reason the group chat still exists.",
    avoid: [
      "High-conflict environments that treat compassion as weakness",
      "Roles with endless output but zero human outcomes",
      "Anything requiring you to pretend people's feelings are noise",
    ],
    projects: [
      { title: "Check in on 3 people this week", desc: "Not 'hey' — a real question about the thing they mentioned last time.", firstStep: "Message one person right now with something specific to them." },
      { title: "Start a 'good stuff' thread", desc: "Once a week, send your friends one thing you genuinely appreciated about them.", firstStep: "Write the first appreciation and hit send today." },
      { title: "Volunteer somewhere with real faces", desc: "Tutoring, shelter help, community events — 2 hours, actual humans, actual difference.", firstStep: "Look up one local organization and their volunteer slot." },
    ],
  },
};

// ── Scoring ────────────────────────────────────────────────────────────────

const KIND_TO_KEY: Record<string, PassionKey> = {
  "rabbit-hole": "analyze", chaos: "analyze", patterns: "analyze",
  creation: "create", focus: "create",
  people: "connect",
  care: "care",
  perform: "perform",
  building: "build", fixing: "build",
};

const TEXT_HINTS: Record<PassionKey, string[]> = {
  analyze: ["research", "rabbit hole", "wiki", "why", "pattern", "analyz", "question", "data", "google", "deep dive", "curious", "investigate", "compare", "source"],
  create: ["draw", "drawing", "art", "edit", "video", "make", "create", "design", "write", "song", "doodle", "edit", "film", "write", "creative", "build story"],
  connect: ["talk", "friend", "chat", "people", "argue", "debate", "relationship", "conversation", "voice note", "message", "everyone", "social"],
  perform: ["stage", "sing", "perform", "mic", "audience", "present", "concert", "act", "shout", "crowd", "watch me"],
  build: ["fix", "build", "engine", "code", "tinker", "construct", "prototype", "gadget", "wire", "tool", "repair", "app"],
  care: ["help", "listen", "comfort", "care", "support", "feel", "friend", "therapist", "empathy", "check in", "advice", "hug"],
};

function textKeys(text: string): PassionKey[] {
  const t = text.toLowerCase();
  const hits: PassionKey[] = [];
  (Object.keys(TEXT_HINTS) as PassionKey[]).forEach((k) => {
    if (TEXT_HINTS[k].some((h) => t.includes(h))) hits.push(k);
  });
  return hits;
}

function batteryKey(choice: string): PassionKey | null {
  const c = choice.toLowerCase();
  if (c.includes("draw") || c.includes("edit") || c.includes("video")) return "create";
  if (c.includes("game")) return "build";
  if (c.includes("talk")) return "connect";
  if (c.includes("wiki") || c.includes("read")) return "analyze";
  if (c.includes("music")) return "perform";
  if (c.includes("build") || c.includes("random")) return "build";
  if (c.includes("nothing")) return null;
  return null;
}

function freezeKey(chip: string | null, text: string): PassionKey[] {
  const keys = textKeys(text);
  if (chip) {
    const c = chip.toLowerCase();
    if (c.includes("research")) keys.push("analyze");
    if (c.includes("making")) keys.push("create");
    if (c.includes("talking")) keys.push("connect");
    if (c.includes("arguing")) keys.push("connect");
    if (c.includes("planning")) keys.push("analyze");
  }
  return keys;
}

export interface VaultInput {
  ratings: { verb: string | null; category: string; score: number; thought: string | null }[];
  freezes: { text: string; chip: string | null }[];
  batteries: { choice: string; note: string | null }[];
  probes: { verb: string; depth: number; battery: string }[];
  peers: { answers: string[] }[];
  chats: { role: string; content: string }[];
}

export function computeVault(input: VaultInput): VaultResult {
  const w: Record<PassionKey, number> = { create: 0, analyze: 0, connect: 0, perform: 0, build: 0, care: 0 };

  for (const r of input.ratings) {
    const verbKey = r.verb && r.verb in w ? (r.verb as PassionKey) : undefined;
    const key: PassionKey | undefined = verbKey ?? KIND_TO_KEY[r.category];
    if (!key) continue;
    let weight = r.score >= 5 ? (r.score / 10) * 2 : (r.score / 10) * 0.5;
    if (r.score >= 8) weight *= 1.3;
    w[key] += weight;
    if (r.thought && r.thought.trim()) {
      for (const k of textKeys(r.thought)) w[k] += 0.25;
    }
  }

  for (const f of input.freezes) {
    for (const k of freezeKey(f.chip, f.text)) w[k] += 0.8;
  }

  for (const b of input.batteries) {
    const k = batteryKey(b.choice);
    if (k) w[k] += 1.2;
    if (b.note) for (const k2 of textKeys(b.note)) w[k2] += 0.3;
  }

  for (const p of input.probes) {
    const key = (p.verb as PassionKey) in w ? (p.verb as PassionKey) : "analyze";
    w[key] += p.battery === "energizing" ? (p.depth + 1) * 1.5 : (p.depth + 1) * 0.4;
  }

  for (const peer of input.peers) {
    const seen = new Set<PassionKey>();
    for (const a of peer.answers) for (const k of textKeys(a)) if (!seen.has(k)) { seen.add(k); w[k] += 0.9; }
  }

  let chatBoost = 0;
  for (const c of input.chats) {
    if (c.role !== "user" || chatBoost >= 1.5) continue;
    for (const k of textKeys(c.content)) { w[k] += 0.15; chatBoost += 0.15; }
  }

  // floor so the reveal is never empty
  let sum = Object.values(w).reduce((a, b) => a + b, 0);
  if (sum <= 0) {
    (Object.keys(w) as PassionKey[]).forEach((k) => { w[k] = 1; });
    sum = 6;
  }

  const entries = (Object.entries(w) as [PassionKey, number][])
    .map(([key, weight]) => ({ key, raw: weight }))
    .sort((a, b) => b.raw - a.raw)
    .slice(0, 5);

  // percentages that sum to 100
  let acc = 0;
  const top = entries.map((e, i) => {
    let pct = Math.max(3, Math.round((e.raw / sum) * 100));
    if (i === entries.length - 1) pct = Math.max(3, 100 - acc);
    acc += pct;
    return { key: e.key, pct: Math.min(100, pct), info: PASSIONS[e.key] };
  });
  // fix rounding drift on first bar
  const total = top.reduce((a, b) => a + b.pct, 0);
  if (total !== 100 && top[0]) top[0].pct = Math.max(3, top[0].pct + (100 - total));

  const dominant = { key: top[0].key, ...PASSIONS[top[0].key as PassionKey] };
  return { top, dominant };
}
