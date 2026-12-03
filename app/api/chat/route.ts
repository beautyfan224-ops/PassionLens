import { NextRequest, NextResponse } from "next/server";
import { getProfile, addChat } from "@/lib/store";

// ── The Silent Mirror ──────────────────────────────────────────────────────
// Local, rule-based reflector. No external API keys required — it asks curious
// questions and never labels anyone. Ever.

const PATTERNS: { test: RegExp; replies: string[] }[] = [
  {
    test: /overthink|analyz|replay|spiral|3\s*am|2\s*am|can'?t stop|racing thought/i,
    replies: [
      "Hmm. Your brain is running the same file on loop — what do you think it's protecting you from if it stops?",
      "That replay button is loud right now. If the 5-second interaction had a sequel, what would actually happen next?",
      "Okay, zoom out with me for a second: on a scale of 'fine' and 'actually fine', where is this really sitting?",
    ],
  },
  {
    test: /no (special )?skill|waste time|useless|not good at (anything|this)|imposter|fraud/i,
    replies: [
      "Careful — that's the 'Hidden One' story talking. What's something you've done for hours when nobody assigned it to you?",
      "Interesting claim. Counter-question: what would your last 3 browser tabs say about that 'no skills' theory?",
      "If wasting time were the skill, you'd be world-class — but seriously, what did you do today that felt least like work?",
    ],
  },
  {
    test: /rabbit hole|wiki|research|deep dive|one more (search|video|article)|random (topic|article)/i,
    replies: [
      "Ooh, down the hole again. What was the very first link — and how far are you from it now?",
      "That's not a waste, that's your analyst mode on full blast. What surprised you most along the way?",
      "Be honest: did you come out knowing more, or just knowing that you know nothing? (Both are data.)",
    ],
  },
  {
    test: /confus|which one|pick|choose|decid|torn between|2[ -]3 things|path/i,
    replies: [
      "The Torn One's classic dilemma. If both paths were guaranteed to work, which one would you open first?",
      "What if choosing isn't the goal this week — what if you just auditioned each one for 30 minutes?",
      "Which of them makes you lose track of time? That's usually the honest vote.",
    ],
  },
  {
    test: /tired|exhaust|burn ?out|sleep|drained|can'?t even/i,
    replies: [
      "That sounds heavy. Battery at what percent right now — and what's the tiniest thing that would add 1%?",
      "You're allowed to be tired without earning it first. What felt most draining today?",
      "No fixing, no advice — just noticing: your system asked for a pause. What would a 10-minute pause look like?",
    ],
  },
  {
    test: /sad|lonely|cry|depress|empty|hurt|broke up|left out/i,
    replies: [
      "I'm really glad you said that out loud here. What's the heaviest part of it right now?",
      "That deserves more than a shrug. Who in your life could hear this exact sentence too?",
      "Sitting with that for a second — what would you tell a friend who said this to you?",
    ],
  },
  {
    test: /angry|mad|fight|argu|hate|unfair|pissed/i,
    replies: [
      "Okay, that does sound unfair. What's the part that stings the most — the event or the meaning you gave it?",
      "Arguing mode activated. If you could make one point land, what would it be?",
      "Fuel detected. What's the honest version of what you'd do with all that energy?",
    ],
  },
  {
    test: /happy|excited|finally|nailed|shipped|got (the|it)|proud|yay/i,
    replies: [
      "Wait — tell me more! What did you make happen?",
      "That's the good stuff. Which part of it felt the most like 'this is so me'?",
      "Bookmark this feeling. Future-you is going to need the receipt. What was the win exactly?",
    ],
  },
  {
    test: /meme|relat|literally me|felt that/i,
    replies: [
      "The memes know. Which one hit the hardest — and what did it get right about you?",
      "Recognition over recall, as always. What would you rate that feeling out of 10?",
    ],
  },
  {
    test: /project|build|make|design|edit|code|draw|write/i,
    replies: [
      "Maker energy. What's the smallest unfinished piece you could finish in the next 20 minutes?",
      "Ooh. Is this a 'talk about it' project or a 'let's actually open the file' project?",
      "What's stopping version one from existing? (Serious question — the answer is usually smaller than you think.)",
    ],
  },
];

const FALLBACKS = [
  "Tell me more — I'm listening with zero judgment. What happened right before this feeling?",
  "Okay… and what do you think is underneath that? One layer deeper.",
  "Interesting. If that thought had a title, what would you call it?",
  "Say the unedited version. This corner of the internet can handle it.",
  "Hmm. What would tomorrow look like if this particular worry took the night off?",
];

let fallbackIdx = 0;

function silentMirrorReply(message: string): string {
  for (const p of PATTERNS) {
    if (p.test.test(message)) {
      return p.replies[Math.floor(Math.random() * p.replies.length)];
    }
  }
  const fb = FALLBACKS[fallbackIdx % FALLBACKS.length];
  fallbackIdx += 1;
  return fb;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const profileId = String(body.profileId ?? "");
    const message = String(body.message ?? "").trim().slice(0, 2000);
    if (!message) return NextResponse.json({ error: "empty message" }, { status: 400 });
    const profile = getProfile(profileId);
    if (!profile) return NextResponse.json({ error: "unknown profile" }, { status: 404 });

    addChat({ profileId, role: "user", content: message });

    // human-ish pause so the typing indicator feels real
    await sleep(700 + Math.random() * 900);

    const reply = silentMirrorReply(message);
    addChat({ profileId, role: "assistant", content: reply });

    return NextResponse.json({ ok: true, reply });
  } catch (e) {
    console.error("[api/chat]", e);
    return NextResponse.json({ error: "chat failed" }, { status: 500 });
  }
}
