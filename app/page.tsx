"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Sparkles, Lock, Copy, Check, Send, Mic, ChevronLeft, ChevronRight, Share2,
  ExternalLink, RefreshCw, X, Heart, Moon, Sun, Zap, Eye, Brain, GraduationCap,
  FlaskConical, ShieldCheck, Clock3, BatteryCharging, MessageCircleHeart, Users,
  ArrowRight, PartyPopper, FileDown, RotateCcw,
} from "lucide-react";
import { MEMES, PROBES, BATTERY_CHOICES, FREEZE_CHIPS, type VaultResult } from "@/lib/vault";

// ── Types ───────────────────────────────────────────────────────────────────
interface Profile { id: string; displayName: string; ageBracket: string; userType: string; inviteCode: string; mirrorPieces: number; lastActiveDate?: string | null }
interface Rating { id: string; memeId: string; category: string; verb: string | null; score: number; thought: string | null; createdAt: string }
interface Freeze { id: string; text: string; chip: string | null; slot: string; createdAt: string }
interface Battery { id: string; choice: string; note: string | null; createdAt: string }
interface ChatMsg { id: string; role: string; content: string; createdAt: string }
interface Peer { id: string; respondentName: string; relation: string; answers: string[]; createdAt: string }
interface ProbeLog { id: string; probeId: string; verb: string; depth: number; battery: string; createdAt: string }
interface StateData {
  profile: Profile; ratings: Rating[]; freezes: Freeze[]; batteries: Battery[];
  chats: ChatMsg[]; peers: Peer[]; probes: ProbeLog[];
  unlocked: boolean; vault: VaultResult | null; daysMissed: number; today: string;
}
type Tab = "mirror" | "memes" | "ai" | "peer";

const AGE_OPTIONS = [
  { value: "11-13", label: "11–13", emoji: "🌱", sub: "Middle school" },
  { value: "14-18", label: "14–18", emoji: "🎒", sub: "High school" },
  { value: "19+", label: "19+", emoji: "🎓", sub: "Gap / uni prep" },
];

function sliderLabel(v: number) {
  if (v <= 2) return "Not me at all 😐";
  if (v <= 4) return "Meh… maybe a little";
  if (v <= 6) return "Kinda me 👀";
  if (v <= 8) return "Very me 😳";
  if (v === 9) return "Literally me every day";
  return "Literally me every day 💀";
}

function fmtDate(iso: string) {
  try { return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" }); }
  catch { return ""; }
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* fall through */ }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

// ── 14-piece mosaic mirror ──────────────────────────────────────────────────
const SHARD_GRADIENTS = [
  "from-amber-300 via-orange-400 to-rose-400", "from-violet-400 via-fuchsia-500 to-pink-500",
  "from-cyan-300 via-sky-400 to-blue-500", "from-emerald-300 via-teal-400 to-cyan-500",
  "from-rose-400 via-pink-500 to-fuchsia-500", "from-yellow-300 via-amber-400 to-orange-500",
  "from-indigo-400 via-violet-500 to-purple-600", "from-teal-300 via-emerald-400 to-green-500",
  "from-fuchsia-400 via-purple-500 to-indigo-500", "from-orange-300 via-rose-400 to-red-400",
  "from-sky-400 via-cyan-400 to-teal-400", "from-lime-300 via-emerald-400 to-teal-500",
  "from-purple-400 via-indigo-500 to-blue-600", "from-amber-300 via-yellow-400 to-amber-500",
];

function MirrorMosaic({ pieces, size = "md" }: { pieces: number; size?: "md" | "lg" }) {
  const rows = [[0, 1, 2], [3, 4, 5, 6], [7, 8, 9, 10], [11, 12, 13]];
  return (
    <div className={`mx-auto w-full ${size === "lg" ? "max-w-[240px]" : "max-w-[230px]"} rounded-t-[999px] rounded-b-[28px] border-[5px] border-amber-300/90 bg-[#241a3f] p-2 shadow-[0_0_45px_rgba(251,191,36,0.25)] overflow-hidden`}>
      <div className="space-y-[3px]">
        {rows.map((row, ri) => (
          <div key={ri} className="flex gap-[3px]">
            {row.map((i) => {
              const on = i < pieces;
              return (
                <div
                  key={i}
                  className={`h-11 sm:h-12 flex-1 grid place-items-center text-[13px] transition-all duration-700 ${on ? `bg-gradient-to-br ${SHARD_GRADIENTS[i]} animate-shard text-white/95` : "bg-white/[0.05] text-white/20 border border-dashed border-white/15"}`}
                  style={{ animationDelay: `${i * 0.25}s`, clipPath: ri % 2 === 0 ? "polygon(4% 0,100% 6%,96% 100%,0 92%)" : "polygon(0 8%,96% 0,100% 94%,4% 100%)" }}
                >
                  {on ? "✨" : "·"}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main ────────────────────────────────────────────────────────────────────
export default function Home() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [data, setData] = useState<StateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("mirror");
  const [showReveal, setShowReveal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");
  const initialMissed = useRef(0);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // onboarding
  const [obStep, setObStep] = useState(1);
  const [obName, setObName] = useState("");
  const [obAge, setObAge] = useState("14-18");
  const [obType, setObType] = useState<"A" | "B">("A");
  const [obSaving, setObSaving] = useState(false);

  // memes
  const [memeIdx, setMemeIdx] = useState(0);
  const [slider, setSlider] = useState(6);
  const [thought, setThought] = useState("");
  const [savingMeme, setSavingMeme] = useState(false);
  const touchX = useRef<number | null>(null);

  // freeze
  const [freezeSlot, setFreezeSlot] = useState("Afternoon");
  const [freezeChip, setFreezeChip] = useState<string | null>(null);
  const [freezeText, setFreezeText] = useState("");
  const [listening, setListening] = useState(false);

  // battery
  const [batteryChoice, setBatteryChoice] = useState<string | null>(null);
  const [batteryNote, setBatteryNote] = useState("");

  // probes: probeId -> {stage, phase: 'going'|'battery'|'done'}
  const [probeState, setProbeState] = useState<Record<string, { stage: number; phase: "going" | "battery" | "done" }>>({});

  // chat
  const [chatInput, setChatInput] = useState("");
  const [chatTyping, setChatTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // peer
  const [copied, setCopied] = useState(false);

  function showToast(msg: string) {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }

  async function refresh(pid: string, keepMissed = true) {
    try {
      const r = await fetch(`/api/state?profileId=${pid}`);
      if (!r.ok) return;
      const d: StateData = await r.json();
      setData(d);
      setProfile(d.profile);
      if (!keepMissed) initialMissed.current = d.daysMissed;
    } catch { /* offline */ }
  }

  useEffect(() => {
    setOrigin(window.location.origin);
    // PWA shortcut deep-links: /?tab=memes etc.
    try {
      const t = new URLSearchParams(window.location.search).get("tab");
      if (t === "memes" || t === "ai" || t === "peer" || t === "mirror") setTab(t);
    } catch { /* ignore */ }
    try {
      const raw = localStorage.getItem("pl_profile");
      if (raw) {
        const p = JSON.parse(raw) as Profile;
        setProfile(p);
        refresh(p.id, false).finally(() => setLoading(false));
        return;
      }
    } catch { /* ignore */ }
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [data?.chats, tab, chatTyping]);

  const pieces = data?.profile.mirrorPieces ?? profile?.mirrorPieces ?? 1;
  const unlocked = !!data?.unlocked;
  const inviteLink = profile ? `${origin}/peer/${profile.inviteCode}` : "";

  async function finishOnboarding() {
    setObSaving(true);
    try {
      const r = await fetch("/api/profile", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName: obName.trim() || "Friend", ageBracket: obAge, userType: obType }),
      });
      if (!r.ok) throw new Error("bad status");
      const d = await r.json();
      const p = d.profile as Profile;
      localStorage.setItem("pl_profile", JSON.stringify(p));
      setProfile(p);
      initialMissed.current = 0;
      await refresh(p.id, false);
      showToast("Day 1 begins ✨ Your first mirror piece is glowing.");
    } catch {
      showToast("Hmm, connection hiccup — tap begin again.");
    } finally { setObSaving(false); }
  }

  async function postActivity(body: Record<string, unknown>, successMsg?: string) {
    if (!profile) return null;
    try {
      const r = await fetch("/api/activity", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileId: profile.id, ...body }),
      });
      if (!r.ok) throw new Error("bad status");
      const d = await r.json().catch(() => ({}));
      if (successMsg) showToast(successMsg);
      if (d.gained) setTimeout(() => showToast("✨ A new mirror piece just glowed on!"), 600);
      await refresh(profile.id);
      return d;
    } catch {
      showToast("Couldn't save that — check your connection and try again.");
      return null;
    }
  }

  // memes
  const meme = MEMES[memeIdx];
  const ratedToday = useMemo(() => {
    if (!data) return 0;
    return data.ratings.filter((r) => r.createdAt.slice(0, 10) === data.today).length;
  }, [data]);

  async function saveMeme(next = true) {
    if (!meme || savingMeme) return;
    setSavingMeme(true);
    try {
      const d = await postActivity(
        { type: "rating", memeId: meme.id, category: meme.kind, verb: meme.verb, score: slider, thought: thought.trim() || null },
        slider >= 8 ? "Logged. The Vault keeps it secret — no score shown to you. 🤫" : "Logged quietly in the Vault 🤫"
      );
      if (!d) return; // network failure — stay on this card
      setThought("");
      setSlider(6);
      if (next) setMemeIdx((i) => Math.min(MEMES.length, i + 1));
    } finally {
      setSavingMeme(false);
    }
  }

  // freeze voice
  function startVoice() {
    const w = window as unknown as { webkitSpeechRecognition?: new () => { lang: string; onresult: ((e: { results: { [k: number]: { transcript: string } }[] }) => void) | null; onend: (() => void) | null; start: () => void }; SpeechRecognition?: new () => { lang: string; onresult: ((e: { results: { [k: number]: { transcript: string } }[] }) => void) | null; onend: (() => void) | null; start: () => void } };
    const Ctor = w.webkitSpeechRecognition || w.SpeechRecognition;
    if (!Ctor) {
      setListening(true);
      setTimeout(() => {
        setListening(false);
        setFreezeText((t) => (t ? t + " " : "") + "[voice note] I was just… lost in thought about something I can't stop replaying. ");
        showToast("Voice captured as a note — edit it to sound like you 🎙️");
      }, 1400);
      return;
    }
    try {
      const rec = new Ctor();
      rec.lang = "en-US";
      rec.onresult = (e) => setFreezeText((t) => t + e.results[0][0].transcript);
      rec.onend = () => setListening(false);
      setListening(true);
      rec.start();
    } catch { setListening(false); }
  }

  // chat
  async function sendChat(text?: string) {
    const msg = (text ?? chatInput).trim();
    if (!msg || !profile || chatTyping) return;
    setChatInput("");
    setChatTyping(true);
    try {
      const r = await fetch("/api/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileId: profile.id, message: msg }),
      });
      if (!r.ok) throw new Error("bad status");
      await refresh(profile.id);
    } catch {
      showToast("The Mirror went quiet — try again in a second.");
      setChatInput((prev) => prev || msg); // give the text back
    } finally { setChatTyping(false); }
  }

  // probes
  async function finishProbe(probeId: string, verb: string, depth: number, battery: string) {
    const d = await postActivity({ type: "probe", probeId, verb, depth, battery }, battery === "energizing" ? "Logged ⚡ Pure play detected (Vault only)." : "Logged. Honest answers only here 🤢");
    if (!d) return;
    setProbeState((s) => ({ ...s, [probeId]: { stage: depth, phase: "done" } }));
  }

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Hey there" : hour < 21 ? "Good evening" : "Night owl mode";
  const firstName = profile?.displayName.split(" ")[0] || "friend";
  const todayRituals = [
    { label: `Rate some memes (${Math.min(3, ratedToday)}/3)`, done: ratedToday >= 3, tab: "memes" as Tab },
    { label: "Freeze! check-in", done: !!data?.freezes.some((f) => f.createdAt.slice(0, 10) === data.today), tab: "mirror" as Tab },
    { label: "8 PM battery check-in", done: !!data?.batteries.some((b) => b.createdAt.slice(0, 10) === data.today), tab: "mirror" as Tab },
    { label: "Vent to the Silent Mirror", done: !!data?.chats.some((c) => c.createdAt.slice(0, 10) === data.today && c.role === "user"), tab: "ai" as Tab },
    { label: "Invite someone who knows you", done: (data?.peers.length ?? 0) > 0, tab: "peer" as Tab },
  ];

  async function copySummary() {
    if (!data?.vault) return;
    const v = data.vault;
    const text = `🪞 My PassionLens Reveal\nDominant: ${v.top.map((s) => `${s.pct}% ${s.info.label}`).join(" • ")}\nMajors to explore: ${v.dominant.majors.join(", ")}\nSuperpower: ${v.dominant.superpower}`;
    const ok = await copyText(text);
    showToast(ok ? "Summary copied 📋 Paste it anywhere." : "Couldn't copy automatically — try selecting the text.");
  }

  function startOver() {
    localStorage.removeItem("pl_profile");
    window.location.reload();
  }

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-[100dvh] bg-[#17122b] relative overflow-hidden">
      {/* ambient background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-violet-600/25 blur-3xl" />
        <div className="absolute top-1/3 -right-32 w-96 h-96 rounded-full bg-amber-500/15 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="absolute top-16 left-[6%] text-3xl animate-floaty opacity-50 hidden md:block" style={{ ["--r" as string]: "-8deg" }}>🪞</div>
        <div className="absolute bottom-24 right-[8%] text-3xl animate-floaty opacity-50 hidden md:block" style={{ ["--r" as string]: "10deg", animationDelay: "1.2s" }}>✨</div>
      </div>

      <div className="relative z-10 flex items-stretch justify-center gap-10 min-h-[100dvh] lg:py-6 lg:px-8 max-w-6xl mx-auto w-full">
        {/* Desktop side panel */}
        <aside className="hidden lg:flex flex-col justify-between py-6 pr-2 w-[340px] shrink-0">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-300 to-orange-500 grid place-items-center text-2xl shadow-lg shadow-amber-500/30">🪞</div>
              <div>
                <p className="font-display text-2xl font-semibold leading-none">PassionLens</p>
                <p className="text-white/50 text-xs mt-1">Unmask your daily habits into your genuine passion.</p>
              </div>
            </div>
            <h2 className="font-display text-[34px] leading-[1.12] font-medium mt-10">
              Your “useless” habits were clues all along.
            </h2>
            <p className="text-white/60 mt-4 leading-relaxed text-[15px]">
              No boring tests. No essays. No scores shown early. Just 3 minutes a day of memes, Freeze! moments and honest vents — while the Hidden Vault quietly connects the dots.
            </p>
            <div className="space-y-3 mt-8">
              {[
                ["😂", "Memes, not tests", "Rate how real each card feels. 60% comfort, 40% secret clues."],
                ["❄️", "Freeze! moments", "Random honest snapshots of what you were actually doing."],
                ["🔒", "Hidden Vault", "Zero percentages until your 14-piece mirror is whole. No overthinking."],
              ].map(([e, t, d]) => (
                <div key={t} className="flex gap-3 bg-white/[0.05] border border-white/10 rounded-2xl p-3.5">
                  <span className="text-2xl">{e}</span>
                  <div><p className="font-black text-sm">{t}</p><p className="text-white/55 text-[13px] leading-snug mt-0.5">{d}</p></div>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-gradient-to-br from-violet-500/20 to-amber-500/15 border border-white/10 rounded-3xl p-5">
            <p className="font-display text-lg">Miss a day? Nothing breaks. 💛</p>
            <p className="text-white/60 text-sm mt-1.5 leading-relaxed">No streak trauma, no resets. The Mosaic Mirror just waits — and welcomes you back warmly.</p>
            <p className="text-amber-200/80 text-xs mt-3 flex items-center gap-1.5"><ShieldCheck className="w-4 h-4" /> Try it on the phone →</p>
          </div>
        </aside>

        {/* Phone app */}
        <div className="relative w-full max-w-[430px] h-[100dvh] lg:h-[calc(100dvh-3rem)] lg:max-h-[880px] bg-[#1d1738] lg:rounded-[38px] lg:border lg:border-white/15 lg:shadow-[0_30px_80px_rgba(0,0,0,0.55)] overflow-hidden flex flex-col shrink-0">
          {loading ? (
            <div className="flex-1 grid place-items-center">
              <div className="text-center"><div className="text-5xl animate-wiggle inline-block">🪞</div><p className="text-white/50 text-sm mt-3">Polishing your mirror…</p></div>
            </div>
          ) : !profile ? (
            /* ── ONBOARDING ── */
            <div className="flex-1 overflow-y-auto no-scrollbar px-5 pt-10 pb-8 animate-pop">
              <div className="text-center">
                <div className="w-[72px] h-[72px] mx-auto rounded-[24px] bg-gradient-to-br from-amber-300 via-orange-400 to-rose-500 grid place-items-center text-4xl shadow-lg shadow-orange-500/30 animate-floaty">🪞</div>
                <p className="text-[10px] tracking-[0.3em] text-amber-300 font-black mt-5">PASSIONLENS</p>
                <h1 className="font-display text-[30px] leading-tight font-semibold mt-2">Unmask your daily habits into your genuine university passion.</h1>
              </div>

              {obStep === 1 && (
                <div className="mt-8 space-y-6 animate-pop">
                  <div>
                    <p className="font-black text-sm text-white/85 mb-2.5">First — what should we call you?</p>
                    <input value={obName} onChange={(e) => setObName(e.target.value)} placeholder="Your name or nickname" maxLength={40}
                      className="w-full bg-white/[0.07] border border-white/15 rounded-2xl px-4 py-3.5 outline-none focus:border-amber-300 placeholder:text-white/30 font-bold" />
                  </div>
                  <div>
                    <p className="font-black text-sm text-white/85 mb-2.5">Your age bracket</p>
                    <div className="grid grid-cols-3 gap-2">
                      {AGE_OPTIONS.map((a) => (
                        <button key={a.value} onClick={() => setObAge(a.value)}
                          className={`rounded-2xl border p-3 text-center transition active:scale-95 ${obAge === a.value ? "bg-amber-400 text-black border-amber-300 shadow-lg shadow-amber-500/25" : "bg-white/[0.06] border-white/12 text-white"}`}>
                          <span className="text-xl block">{a.emoji}</span>
                          <span className="font-display font-semibold block mt-1">{a.label}</span>
                          <span className={`text-[10px] ${obAge === a.value ? "text-black/60" : "text-white/45"}`}>{a.sub}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="font-black text-sm text-white/85 mb-2.5">Honestly, which sounds like you?</p>
                    <div className="space-y-2.5">
                      <button onClick={() => setObType("A")} className={`w-full text-left rounded-2xl border p-4 transition active:scale-[0.99] ${obType === "A" ? "bg-violet-500/25 border-violet-300" : "bg-white/[0.06] border-white/12"}`}>
                        <span className="flex items-center gap-2 font-black"><span className="text-lg">🌫️</span> Type A — The Hidden One</span>
                        <span className="text-white/60 text-sm block mt-1 leading-snug">“I feel like I have no special skill. I just waste time.”</span>
                      </button>
                      <button onClick={() => setObType("B")} className={`w-full text-left rounded-2xl border p-4 transition active:scale-[0.99] ${obType === "B" ? "bg-cyan-500/25 border-cyan-300" : "bg-white/[0.06] border-white/12"}`}>
                        <span className="flex items-center gap-2 font-black"><span className="text-lg">🧭</span> Type B — The Torn One</span>
                        <span className="text-white/60 text-sm block mt-1 leading-snug">“I’m good at 2–3 things and confused about which one to pick.”</span>
                      </button>
                    </div>
                  </div>
                  <button onClick={() => setObStep(2)} className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-black font-black flex items-center justify-center gap-2 active:scale-[0.98] transition shadow-lg shadow-orange-500/25">
                    Continue <ArrowRight className="w-5 h-5" />
                  </button>
                  <p className="text-center text-xs text-white/40">Takes 20 seconds. No email, no password — this phone remembers you.</p>
                </div>
              )}

              {obStep === 2 && (
                <div className="mt-8 animate-pop">
                  <div className="bg-gradient-to-br from-violet-500/25 via-white/[0.06] to-amber-500/20 border border-white/15 rounded-[28px] p-6 text-center">
                    <div className="text-4xl mb-3">🤝</div>
                    <h2 className="font-display text-2xl font-semibold">The Contract of Natural Rhythm</h2>
                    <p className="text-white/75 leading-relaxed mt-3 text-[15px]">
                      “No boring tests. No typing essays. Just hang out here for <b className="text-amber-200">3 minutes a day</b>. We won’t show you any scores early so you don’t overthink. Just be yourself.”
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 mt-4">
                    {[
                      ["😂", "Memes, not exams", "Recognition over recall — always"],
                      ["🔒", "Vault stays sealed", "No +20% teases. Ever"],
                      ["💛", "No streak trauma", "Miss days? Nothing breaks"],
                      ["🪞", "14-piece mirror", "One piece glows per active day"],
                    ].map(([e, t, d]) => (
                      <div key={t} className="bg-white/[0.06] border border-white/10 rounded-2xl p-3.5">
                        <span className="text-xl">{e}</span>
                        <p className="font-black text-[13px] mt-1.5">{t}</p>
                        <p className="text-white/50 text-[11px] leading-snug">{d}</p>
                      </div>
                    ))}
                  </div>
                  <button onClick={finishOnboarding} disabled={obSaving}
                    className="w-full mt-5 py-4 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-black font-black flex items-center justify-center gap-2 active:scale-[0.98] transition shadow-lg shadow-orange-500/25 disabled:opacity-60">
                    {obSaving ? "Setting up your mirror…" : <>I agree — begin Day 1 ✨</>}
                  </button>
                  <button onClick={() => setObStep(1)} className="w-full mt-2 py-2.5 text-white/50 text-sm font-bold">← Back</button>
                </div>
              )}
            </div>
          ) : (
            /* ── MAIN APP ── */
            <>
              {/* top bar */}
              <header className="shrink-0 px-5 pt-4 pb-3 flex items-center justify-between bg-[#1d1738]/90 backdrop-blur z-20">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-300 to-orange-500 grid place-items-center text-lg">🪞</div>
                  <div className="leading-none">
                    <p className="font-display font-semibold">PassionLens</p>
                    <p className="text-[10px] text-white/45 mt-0.5">{greeting}, {firstName} {hour >= 21 ? "🦉" : "👋"}</p>
                  </div>
                </div>
                <button onClick={() => { setTab("mirror"); }} className="flex items-center gap-1.5 bg-white/[0.07] border border-white/12 rounded-full pl-2 pr-3 py-1.5 active:scale-95 transition">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span className="text-xs font-black">{pieces}/14</span>
                </button>
              </header>

              <main className="flex-1 overflow-y-auto no-scrollbar px-5 pb-28">
                {tab === "mirror" && (
                  <div className="animate-pop">
                    {initialMissed.current >= 1 && (
                      <div className="bg-gradient-to-r from-amber-400/20 to-rose-400/15 border border-amber-300/30 rounded-3xl p-4 mb-5 flex gap-3">
                        <span className="text-2xl shrink-0">💛</span>
                        <p className="text-sm leading-relaxed text-amber-50/90">
                          <b>Welcome back!</b> Taking a break is totally okay — {initialMissed.current >= 2 ? `${initialMissed.current} days passed and ` : ""}nothing broke, nothing reset. While you were offline, what was occupying your mind?
                        </p>
                      </div>
                    )}

                    {/* Mirror */}
                    <div className="text-center">
                      <h2 className="font-display text-xl font-semibold">Your Mosaic Mirror</h2>
                      <p className="text-white/50 text-xs mt-1">One piece glows per day you show up as yourself. No streak to break.</p>
                      <div className="mt-4"><MirrorMosaic pieces={pieces} /></div>
                      <p className="text-sm font-bold mt-3 text-amber-100/90">{pieces} of 14 pieces glowing</p>
                      <p className="text-white/45 text-xs mt-0.5">{unlocked ? "Your mirror is whole — the Vault is open." : "Scores stay sealed in the Vault until all 14 glow. That's the deal 🤫"}</p>
                      {unlocked && (
                        <button onClick={() => setShowReveal(true)} className="mt-4 pulse-ring inline-flex items-center gap-2 bg-gradient-to-r from-amber-300 to-orange-500 text-black font-black px-6 py-3.5 rounded-full active:scale-95 transition shadow-xl shadow-amber-500/30">
                          <PartyPopper className="w-5 h-5" /> Reveal my Passion DNA
                        </button>
                      )}
                    </div>

                    {/* Today's rituals */}
                    <div className="mt-6 bg-white/[0.05] border border-white/10 rounded-3xl p-4">
                      <p className="font-black text-sm flex items-center gap-2"><Clock3 className="w-4 h-4 text-amber-300" /> Today&apos;s gentle rhythm <span className="text-white/40 font-bold text-xs">(3 minutes, honestly)</span></p>
                      <div className="mt-3 space-y-2">
                        {todayRituals.map((r) => (
                          <button key={r.label} onClick={() => setTab(r.tab)} className="w-full flex items-center gap-3 bg-black/20 border border-white/[0.07] rounded-2xl px-3.5 py-2.5 text-left active:scale-[0.99] transition">
                            <span className={`w-6 h-6 rounded-full grid place-items-center shrink-0 ${r.done ? "bg-emerald-400 text-black" : "bg-white/10 text-white/40"}`}>{r.done ? <Check className="w-4 h-4" /> : <span className="w-2 h-2 rounded-full bg-current" />}</span>
                            <span className={`text-sm font-bold ${r.done ? "text-white/55 line-through" : ""}`}>{r.label}</span>
                            <ChevronRight className="w-4 h-4 ml-auto text-white/30" />
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Freeze */}
                    <section className="mt-5 bg-gradient-to-br from-cyan-500/15 to-blue-600/10 border border-cyan-300/20 rounded-3xl p-4">
                      <p className="font-black flex items-center gap-2"><span className="text-xl">❄️</span> Freeze! <span className="text-[10px] bg-cyan-400 text-black font-black px-2 py-0.5 rounded-full tracking-wide">EMA CHECK-IN</span></p>
                      <p className="text-white/65 text-sm mt-1.5 leading-snug">What were you doing, thinking about, or looking at for the last 10 minutes? Be 100% honest — no judgment, ever.</p>
                      <div className="flex gap-2 mt-3">
                        {["Morning", "Afternoon", "Late Night"].map((s) => (
                          <button key={s} onClick={() => setFreezeSlot(s)} className={`flex-1 py-2 rounded-xl text-xs font-black border transition active:scale-95 ${freezeSlot === s ? "bg-cyan-400 text-black border-cyan-300" : "bg-black/25 border-white/12 text-white/70"}`}>{s === "Morning" ? "🌅" : s === "Afternoon" ? "☀️" : "🌙"} {s}</button>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {FREEZE_CHIPS.map((c) => (
                          <button key={c} onClick={() => { setFreezeChip(freezeChip === c ? null : c); if (!freezeText) setFreezeText(""); }} className={`text-[11px] font-bold px-2.5 py-1.5 rounded-full border transition active:scale-95 ${freezeChip === c ? "bg-amber-400 text-black border-amber-300" : "bg-black/25 border-white/15 text-white/75"}`}>{c}</button>
                        ))}
                      </div>
                      <div className="flex gap-2 mt-3">
                        <textarea value={freezeText} onChange={(e) => setFreezeText(e.target.value)} rows={2} placeholder="One honest line is perfect. e.g. 'staring at trees thinking about an argument from Tuesday'…" className="flex-1 bg-black/30 border border-white/15 rounded-2xl px-3.5 py-3 text-sm outline-none focus:border-cyan-300 placeholder:text-white/30 resize-none" />
                        <button onClick={startVoice} className={`shrink-0 w-12 rounded-2xl grid place-items-center border transition active:scale-95 ${listening ? "bg-rose-500 border-rose-300 animate-pulse" : "bg-black/30 border-white/15"}`} aria-label="Voice note">
                          <Mic className="w-5 h-5" />
                        </button>
                      </div>
                      {listening && <p className="text-rose-300 text-xs font-bold mt-2 animate-pulse">● Listening… say what you were just doing</p>}
                      <button disabled={!freezeText.trim() && !freezeChip} onClick={async () => { const d = await postActivity({ type: "freeze", text: freezeText.trim() || freezeChip || "", chip: freezeChip, slot: freezeSlot }, "Freeze logged ❄️ Vault noted it — secretly."); if (d) { setFreezeText(""); setFreezeChip(null); } }}
                        className="w-full mt-3 py-3 rounded-2xl bg-cyan-400 text-black font-black text-sm disabled:opacity-35 active:scale-[0.98] transition">Log this moment</button>
                      {data && data.freezes.length > 0 && <p className="text-[11px] text-white/40 mt-2.5">{data.freezes.length} freeze moment{data.freezes.length > 1 ? "s" : ""} captured · latest: “{data.freezes[0].text.slice(0, 70)}”</p>}
                    </section>

                    {/* Battery 8PM */}
                    <section className="mt-5 bg-gradient-to-br from-rose-500/15 to-orange-500/10 border border-rose-300/20 rounded-3xl p-4">
                      <p className="font-black flex items-center gap-2"><BatteryCharging className="w-5 h-5 text-rose-300" /> 8:00 PM Low-Battery Check-In</p>
                      <p className="text-white/65 text-sm mt-1.5 leading-snug">Hey! Your brain battery is probably tired from school. What are you doing right now that feels like play/rest? Even if it seems silly. &lt;3</p>
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {BATTERY_CHOICES.map((c) => (
                          <button key={c} onClick={() => setBatteryChoice(batteryChoice === c ? null : c)} className={`text-[11px] font-bold px-2.5 py-1.5 rounded-full border transition active:scale-95 ${batteryChoice === c ? "bg-rose-400 text-black border-rose-300" : "bg-black/25 border-white/15 text-white/75"}`}>{c}</button>
                        ))}
                      </div>
                      <input value={batteryNote} onChange={(e) => setBatteryNote(e.target.value)} placeholder="Add a tiny note (optional)…" className="w-full mt-3 bg-black/30 border border-white/15 rounded-2xl px-3.5 py-3 text-sm outline-none focus:border-rose-300 placeholder:text-white/30" />
                      <button disabled={!batteryChoice} onClick={async () => { const d = await postActivity({ type: "battery", choice: batteryChoice, note: batteryNote.trim() || null }, "Battery log saved 🔋 That's your honest recharge."); if (d) { setBatteryChoice(null); setBatteryNote(""); } }}
                        className="w-full mt-3 py-3 rounded-2xl bg-gradient-to-r from-rose-400 to-orange-400 text-black font-black text-sm disabled:opacity-35 active:scale-[0.98] transition">That&apos;s what recharges me</button>
                    </section>

                    {/* Rabbit hole probes */}
                    <section className="mt-5">
                      <div className="flex items-center gap-2">
                        <FlaskConical className="w-5 h-5 text-fuchsia-300" />
                        <h3 className="font-display text-lg font-semibold">Deep-Dive Probes</h3>
                        <span className="text-[10px] bg-fuchsia-400/20 border border-fuchsia-300/40 text-fuchsia-200 font-black px-2 py-0.5 rounded-full">PHASE 2</span>
                      </div>
                      <p className="text-white/55 text-xs mt-1 leading-snug">How deep does your curiosity go when nobody&apos;s forcing you? Tap honestly — “that&apos;s enough” is a perfectly good answer.</p>
                      <div className="space-y-3 mt-3">
                        {PROBES.map((probe) => {
                          const st = probeState[probe.id] || { stage: 0, phase: "going" as const };
                          const doneLog = data?.probes.find((p) => p.probeId === probe.id);
                          const phase = doneLog && st.phase !== "done" ? "done" : st.phase;
                          return (
                            <div key={probe.id} className="bg-white/[0.05] border border-white/10 rounded-3xl p-4">
                              <p className="font-black text-sm flex items-center justify-between">{probe.title} {doneLog && <span className="text-[10px] bg-emerald-400/20 text-emerald-200 border border-emerald-300/30 px-2 py-0.5 rounded-full font-black">LOGGED ✓</span>}</p>
                              <p className="text-white/70 text-sm mt-1.5 leading-snug min-h-[42px]">{probe.levels[Math.min(st.stage, 2)]}</p>
                              {phase === "going" && (
                                <div className="flex gap-2 mt-3">
                                  <button onClick={() => {
                                    if (st.stage >= 2) setProbeState((s) => ({ ...s, [probe.id]: { stage: 3, phase: "battery" } }));
                                    else setProbeState((s) => ({ ...s, [probe.id]: { stage: st.stage + 1, phase: "going" } }));
                                  }} className="flex-1 py-2.5 rounded-xl bg-fuchsia-400 text-black font-black text-[13px] active:scale-95 transition">Go Deeper 🔍</button>
                                  <button onClick={() => setProbeState((s) => ({ ...s, [probe.id]: { stage: st.stage, phase: "battery" } }))} className="flex-1 py-2.5 rounded-xl bg-white/[0.08] border border-white/15 font-black text-[13px] active:scale-95 transition">That&apos;s enough ✋</button>
                                </div>
                              )}
                              {phase === "battery" && (
                                <div className="animate-pop">
                                  <p className="text-xs font-black text-white/60 mt-3 mb-2">And honestly — this felt like…</p>
                                  <div className="flex gap-2">
                                    <button onClick={() => finishProbe(probe.id, probe.verb, Math.min(3, st.stage), "energizing")} className="flex-1 py-2.5 rounded-xl bg-amber-400 text-black font-black text-[12px] active:scale-95 transition">⚡ Energizing / Pure Play</button>
                                    <button onClick={() => finishProbe(probe.id, probe.verb, st.stage, "vomit")} className="flex-1 py-2.5 rounded-xl bg-rose-500/25 border border-rose-300/40 font-black text-[12px] active:scale-95 transition">🤢 Makes me wanna vomit</button>
                                  </div>
                                </div>
                              )}
                              {phase === "done" && doneLog && <p className="text-[11px] text-white/45 mt-2">Depth: {"🔍".repeat(doneLog.depth) || "surface"} · Battery: {doneLog.battery === "energizing" ? "⚡ Energizing" : "🤢 Forced"} — sealed in Vault.</p>}
                            </div>
                          );
                        })}
                      </div>
                    </section>

                    {/* Vault status + preview tools */}
                    <div className="mt-5 bg-black/30 border border-dashed border-white/20 rounded-3xl p-4 text-center">
                      <Lock className="w-6 h-6 mx-auto text-amber-300" />
                      <p className="font-black text-sm mt-2">Hidden Vault {unlocked ? "is open 🔓" : "is sealed 🔒"}</p>
                      <p className="text-white/50 text-xs mt-1 leading-snug">No percentages. No partial scores. No overthinking fuel. Just honest moments, quietly collected.</p>
                      <div className="h-2.5 bg-white/10 rounded-full mt-3 overflow-hidden"><div className="h-full bg-gradient-to-r from-amber-300 to-rose-400 rounded-full transition-all duration-700" style={{ width: `${(pieces / 14) * 100}%` }} /></div>
                      <p className="text-[11px] text-white/40 mt-1.5">{pieces}/14 pieces · {14 - pieces} to go</p>
                      <div className="flex gap-2 mt-4">
                        <button onClick={async () => { await postActivity({ type: "simulateTomorrow" }, "Tomorrow, simulated ⏩ +1 piece"); }} className="flex-1 py-2.5 rounded-xl bg-white/[0.07] border border-white/15 text-xs font-black active:scale-95 transition">⏩ Simulate tomorrow (+1 piece)</button>
                        {!unlocked && <button onClick={async () => { const d = await postActivity({ type: "simulateFull" }, "Fast-forwarded for preview ⏩"); if (d) setTimeout(() => setShowReveal(true), 700); }} className="flex-1 py-2.5 rounded-xl bg-white/[0.07] border border-amber-300/40 text-amber-200 text-xs font-black active:scale-95 transition">Preview the Reveal ✨</button>}
                      </div>
                      <p className="text-[10px] text-white/30 mt-2">MVP preview controls — in real life, pieces glow one per active day.</p>
                    </div>
                  </div>
                )}

                {tab === "memes" && (
                  <div className="animate-pop">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="font-display text-xl font-semibold">Watch Memes 😂</h2>
                        <p className="text-white/50 text-xs mt-0.5">60% comfort · 40% secret clues. Just react honestly.</p>
                      </div>
                      <span className="text-xs font-black bg-white/[0.07] border border-white/12 rounded-full px-3 py-1.5">{Math.min(memeIdx, MEMES.length)}/{MEMES.length}</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full mt-3 overflow-hidden"><div className="h-full bg-gradient-to-r from-fuchsia-400 to-amber-400 transition-all" style={{ width: `${(Math.min(memeIdx, MEMES.length) / MEMES.length) * 100}%` }} /></div>

                    {meme ? (
                      <div key={meme.id} className="animate-card mt-4"
                        onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
                        onTouchEnd={(e) => {
                          if (touchX.current === null) return;
                          const dx = e.changedTouches[0].clientX - touchX.current;
                          if (dx < -55) setMemeIdx((i) => Math.min(MEMES.length, i + 1));
                          if (dx > 55) setMemeIdx((i) => Math.max(0, i - 1));
                          touchX.current = null;
                        }}>
                        <div className={`relative rounded-[28px] bg-gradient-to-br ${meme.gradient} p-6 min-h-[320px] flex flex-col shadow-2xl overflow-hidden`}>
                          <div className="absolute -right-6 -top-6 text-[120px] opacity-20 rotate-12 select-none">{Array.from(meme.scene)[0]}</div>
                          <span className="self-start bg-black/35 backdrop-blur text-[10px] font-black tracking-[0.18em] px-3 py-1.5 rounded-full border border-white/25">{meme.tag}</span>
                          <div className="text-center my-auto py-6">
                            <div className="text-[64px] leading-none drop-shadow-xl">{meme.scene}</div>
                            <h3 className="font-display text-[26px] leading-tight font-semibold mt-4 drop-shadow">{meme.title}</h3>
                            <p className="text-white/90 text-[15px] leading-relaxed mt-2.5 max-w-[300px] mx-auto">{meme.caption}</p>
                          </div>
                          <p className="text-center text-[11px] text-white/60 font-bold">swipe or use arrows · no wrong answers</p>
                        </div>

                        {/* Relatability slider */}
                        <div className="bg-white/[0.05] border border-white/10 rounded-3xl p-4 mt-4">
                          <div className="flex items-center justify-between">
                            <p className="font-black text-sm">How relatable is this?</p>
                            <span className="font-display text-2xl font-semibold text-amber-300">{slider}<span className="text-white/40 text-sm">/10</span></span>
                          </div>
                          <input type="range" min={1} max={10} value={slider} onChange={(e) => setSlider(Number(e.target.value))} className="relate w-full mt-3" />
                          <div className="flex justify-between text-[10px] text-white/45 font-bold mt-1"><span>1 · Not me</span><span className="text-amber-200 text-xs">{sliderLabel(slider)}</span><span>10 · Literally me 💀</span></div>
                          <input value={thought} onChange={(e) => setThought(e.target.value)} placeholder="Add a thought about this… (optional)" className="w-full mt-3.5 bg-black/30 border border-white/15 rounded-2xl px-3.5 py-3 text-sm outline-none focus:border-amber-300 placeholder:text-white/30" />
                          <div className="flex gap-2 mt-3">
                            <button onClick={() => saveMeme(true)} disabled={savingMeme} className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-black font-black text-sm active:scale-[0.98] transition disabled:opacity-60">
                              {savingMeme ? "Logging…" : "Save reaction · Next →"}
                            </button>
                            <button onClick={() => { setThought(""); setSlider(6); setMemeIdx((i) => Math.min(MEMES.length, i + 1)); }} className="px-4 rounded-2xl bg-white/[0.07] border border-white/12 font-black text-sm active:scale-95 transition">Skip</button>
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-3 px-1">
                          <button onClick={() => setMemeIdx((i) => Math.max(0, i - 1))} disabled={memeIdx === 0} className="flex items-center gap-1 text-xs font-black text-white/60 disabled:opacity-30 active:scale-95"><ChevronLeft className="w-4 h-4" /> Prev</button>
                          <span className="text-[11px] text-white/35 font-bold">{data?.ratings.length ?? 0} reactions sealed in Vault</span>
                          <button onClick={() => setMemeIdx((i) => Math.min(MEMES.length, i + 1))} className="flex items-center gap-1 text-xs font-black text-white/60 active:scale-95">Next <ChevronRight className="w-4 h-4" /></button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-4 bg-white/[0.05] border border-white/10 rounded-[28px] p-8 text-center animate-pop">
                        <div className="text-6xl">🎉</div>
                        <h3 className="font-display text-2xl font-semibold mt-3">That&apos;s today&apos;s scroll!</h3>
                        <p className="text-white/60 text-sm mt-2 leading-relaxed">Every reaction is sealed in the Vault — no score shown to you, by design. Your mirror gained a little glow from showing up honestly.</p>
                        <button onClick={() => { setMemeIdx(0); }} className="mt-5 inline-flex items-center gap-2 bg-gradient-to-r from-amber-400 to-orange-500 text-black font-black px-5 py-3 rounded-full active:scale-95 transition"><RefreshCw className="w-4 h-4" /> Scroll again</button>
                        <button onClick={() => setTab("mirror")} className="block mx-auto mt-3 text-white/55 text-sm font-bold">Back to my mirror →</button>
                      </div>
                    )}
                  </div>
                )}

                {tab === "ai" && (
                  <div className="animate-pop flex flex-col min-h-[560px]">
                    <div className="bg-gradient-to-br from-violet-500/25 to-fuchsia-500/15 border border-white/12 rounded-3xl p-4 text-center">
                      <div className="text-3xl">🪞💬</div>
                      <h2 className="font-display text-lg font-semibold mt-1">The Silent Mirror</h2>
                      <p className="text-white/60 text-xs mt-1">Overthinking something? Late-night rabbit hole? Vent here anytime. 24/7, zero judgment.</p>
                    </div>

                    <div className="mt-4 space-y-3 flex-1">
                      {(data?.chats.length ?? 0) === 0 && (
                        <div className="flex gap-2.5 animate-pop">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-400 to-fuchsia-500 grid place-items-center shrink-0 text-sm">🌙</div>
                          <div className="bg-white/[0.08] border border-white/10 rounded-2xl rounded-tl-md px-4 py-3 text-sm leading-relaxed max-w-[82%]">
                            Heyy, welcome in. This is the no-judgment corner — late-night thoughts, rabbit holes, overthinking spirals, all of it belongs here. What&apos;s bouncing around in your head right now?
                          </div>
                        </div>
                      )}
                      {data?.chats.map((m) => (
                        <div key={m.id} className={`flex gap-2.5 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
                          <div className={`w-8 h-8 rounded-full grid place-items-center shrink-0 text-sm ${m.role === "user" ? "bg-amber-400 text-black font-black" : "bg-gradient-to-br from-violet-400 to-fuchsia-500"}`}>{m.role === "user" ? firstName[0]?.toUpperCase() : "🌙"}</div>
                          <div className={`px-4 py-3 text-sm leading-relaxed max-w-[80%] ${m.role === "user" ? "bg-gradient-to-br from-amber-400 to-orange-500 text-black font-semibold rounded-2xl rounded-tr-md" : "bg-white/[0.08] border border-white/10 rounded-2xl rounded-tl-md"}`}>{m.content}</div>
                        </div>
                      ))}
                      {chatTyping && (
                        <div className="flex gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-400 to-fuchsia-500 grid place-items-center shrink-0 text-sm">🌙</div>
                          <div className="bg-white/[0.08] border border-white/10 rounded-2xl rounded-tl-md px-4 py-3.5 flex gap-1.5">
                            {[0, 1, 2].map((i) => <span key={i} className="typing-dot w-2 h-2 rounded-full bg-white/70" style={{ animationDelay: `${i * 0.18}s` }} />)}
                          </div>
                        </div>
                      )}
                      <div ref={chatEndRef} />
                    </div>

                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {[
                        "I stayed up analyzing a 5-second interaction again 😭",
                        "I feel like I have no special skill, I just waste time",
                        "Down a weird research rabbit hole at 1AM…",
                        "I'm good at 2-3 things and confused which to pick",
                      ].map((p) => (
                        <button key={p} onClick={() => sendChat(p)} className="text-[11px] font-bold bg-white/[0.06] border border-white/12 rounded-full px-3 py-2 active:scale-95 transition text-left">{p}</button>
                      ))}
                    </div>
                    <div className="flex gap-2 mt-3 sticky bottom-0 bg-[#1d1738] pt-2 pb-1">
                      <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && sendChat()} placeholder="Dump the thought. Raw is perfect…" className="flex-1 bg-white/[0.07] border border-white/15 rounded-full px-4 py-3.5 text-sm outline-none focus:border-fuchsia-300 placeholder:text-white/30" />
                      <button onClick={() => sendChat()} disabled={!chatInput.trim() || chatTyping} className="w-12 h-12 shrink-0 rounded-full bg-gradient-to-br from-violet-400 to-fuchsia-500 grid place-items-center disabled:opacity-40 active:scale-95 transition"><Send className="w-5 h-5" /></button>
                    </div>
                    <p className="text-center text-[10px] text-white/30 mt-1.5">The Silent Mirror asks curious questions — it never labels you. Ever.</p>
                  </div>
                )}

                {tab === "peer" && (
                  <div className="animate-pop">
                    <div className="text-center">
                      <div className="text-5xl">👥🪞</div>
                      <h2 className="font-display text-xl font-semibold mt-2">The 360° Mirror</h2>
                      <p className="text-white/55 text-sm mt-1 leading-snug">Sometimes other people see your pattern before you do. Invite 2–3 people who know you — they need <b className="text-amber-200">no account</b>.</p>
                    </div>

                    <div className="bg-white/[0.05] border border-white/12 rounded-3xl p-4 mt-5">
                      <p className="text-xs font-black tracking-wide text-white/60">YOUR PERSONAL MIRROR LINK</p>
                      <div className="flex items-center gap-2 mt-2.5 bg-black/35 border border-white/12 rounded-2xl px-3.5 py-3">
                        <span className="text-[13px] font-bold text-amber-100 truncate flex-1">{inviteLink || "…"}</span>
                        <button onClick={async () => {
                          const ok = await copyText(inviteLink);
                          if (ok) { setCopied(true); setTimeout(() => setCopied(false), 1800); }
                          else showToast("Couldn't copy — long-press the link instead.");
                        }} className="shrink-0 flex items-center gap-1.5 bg-amber-400 text-black text-xs font-black px-3 py-2 rounded-xl active:scale-95 transition">
                          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} {copied ? "Copied" : "Copy"}
                        </button>
                      </div>
                      <div className="flex gap-2 mt-2.5">
                        <a href={`https://wa.me/?text=${encodeURIComponent(`Hey! Quick favour — I'm using PassionLens to figure out my actual strengths. No sign-up needed, just 4 honest questions about me. It takes 2 mins: ${inviteLink}`)}`} target="_blank" rel="noreferrer" className="flex-1 py-3 rounded-2xl bg-emerald-500/20 border border-emerald-300/35 text-emerald-100 font-black text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition"><Share2 className="w-4 h-4" /> WhatsApp</a>
                        <button onClick={() => { if (navigator.share) navigator.share({ title: "PassionLens 360 Mirror", text: "4 honest questions about me — no account needed:", url: inviteLink }).catch(() => {}); else { copyText(inviteLink).then((ok) => showToast(ok ? "Link copied — paste it anywhere 📋" : "Couldn't copy the link.")); } }} className="flex-1 py-3 rounded-2xl bg-white/[0.07] border border-white/15 font-black text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition"><Share2 className="w-4 h-4" /> Share link</button>
                      </div>
                      <a href={inviteLink || "#"} target="_blank" rel="noreferrer" className="mt-3 flex items-center justify-center gap-1.5 text-xs font-bold text-cyan-200/80 hover:text-cyan-100">Preview it like a friend would (opens in new tab) <ExternalLink className="w-3.5 h-3.5" /></a>
                    </div>

                    <div className="mt-4 bg-black/25 border border-white/10 rounded-3xl p-4">
                      <p className="font-black text-sm">They&apos;ll be asked…</p>
                      <ol className="mt-2.5 space-y-2">
                        {[
                          `What is one weird habit or topic ${firstName} does or talks about constantly?`,
                          `What do they do for hours without getting tired, even if it seems useless?`,
                          `If ${firstName} was trapped in a room with only one thing to do, what would it be?`,
                          `What do they complain about or debate about the most?`,
                        ].map((q, i) => (
                          <li key={i} className="flex gap-2.5 text-sm text-white/70 leading-snug"><span className="shrink-0 w-5 h-5 rounded-full bg-white/10 grid place-items-center text-[10px] font-black mt-0.5">{i + 1}</span>{q}</li>
                        ))}
                      </ol>
                    </div>

                    <div className="mt-5">
                      <p className="font-black flex items-center gap-2"><Users className="w-4 h-4 text-amber-300" /> Responses received <span className="text-xs bg-white/10 rounded-full px-2 py-0.5">{data?.peers.length ?? 0}</span></p>
                      {(data?.peers.length ?? 0) === 0 ? (
                        <div className="bg-white/[0.04] border border-dashed border-white/15 rounded-3xl p-6 text-center mt-3">
                          <div className="text-4xl">👀</div>
                          <p className="text-white/60 text-sm mt-2 leading-relaxed">No reflections yet. Send your link to a bestie, sibling, or parent — honest beats flattering, every time.</p>
                        </div>
                      ) : (
                        <div className="space-y-3 mt-3">
                          {data!.peers.map((p) => (
                            <div key={p.id} className="bg-white/[0.05] border border-white/10 rounded-3xl p-4 animate-pop">
                              <div className="flex items-center justify-between">
                                <p className="font-black text-sm">{p.respondentName} <span className="text-white/45 font-bold text-xs">· {p.relation}</span></p>
                                <span className="text-[11px] text-white/40 font-bold">{fmtDate(p.createdAt)}</span>
                              </div>
                              <div className="mt-2.5 space-y-1.5">
                                {(p.answers as string[]).map((a, i) => (
                                  <p key={i} className="text-[13px] text-white/65 leading-snug"><span className="text-amber-300 font-black">Q{i + 1}.</span> {a}</p>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 bg-gradient-to-br from-violet-500/20 to-transparent border border-white/10 rounded-3xl p-4">
                      <p className="font-black text-sm flex items-center gap-2"><Heart className="w-4 h-4 text-rose-300" /> Your profile</p>
                      <p className="text-white/60 text-sm mt-1.5">{firstName} · Age {profile.ageBracket} · {profile.userType === "A" ? "Type A — “I feel like I have no special skill”" : "Type B — “Good at 2–3 things, torn between them”"}</p>
                      <button onClick={startOver} className="mt-3 text-xs font-bold text-white/40 underline underline-offset-2">Start over on this device</button>
                    </div>
                  </div>
                )}
              </main>

              {/* Bottom nav */}
              <nav className="absolute bottom-0 inset-x-0 z-30 px-4 pb-4 pt-2 bg-gradient-to-t from-[#1d1738] via-[#1d1738]/95 to-transparent nav-safe">
                <div className="bg-[#2a2148]/95 backdrop-blur border border-white/12 rounded-[26px] p-1.5 flex shadow-2xl">
                  {([
                    ["mirror", "🪞", "Mirror"],
                    ["memes", "😂", "Memes"],
                    ["ai", "💬", "AI Vent"],
                    ["peer", "👥", "360 Link"],
                  ] as [Tab, string, string][]).map(([t, e, label]) => (
                    <button key={t} onClick={() => setTab(t)} className={`relative flex-1 py-2.5 rounded-[20px] flex flex-col items-center gap-0.5 transition active:scale-95 ${tab === t ? "bg-gradient-to-br from-amber-400 to-orange-500 text-black shadow-lg shadow-orange-500/25" : "text-white/65"}`}>
                      <span className="text-lg leading-none">{e}</span>
                      <span className="text-[10px] font-black">{label}</span>
                      {t === "peer" && (data?.peers.length ?? 0) > 0 && <span className="absolute top-1.5 right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-black grid place-items-center">{data!.peers.length}</span>}
                      {t === "mirror" && unlocked && tab !== "mirror" && <span className="absolute top-1.5 right-2.5 w-2.5 h-2.5 rounded-full bg-amber-300 animate-pulse" />}
                    </button>
                  ))}
                </div>
              </nav>

              {/* Toast */}
              {toast && (
                <div className="absolute top-16 inset-x-5 z-40 animate-pop pointer-events-none">
                  <div className="bg-[#2e2456] border border-amber-300/40 rounded-2xl px-4 py-3 shadow-2xl flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                    <p className="text-[13px] font-bold leading-snug">{toast}</p>
                  </div>
                </div>
              )}

              {/* ── REVEAL ── */}
              {showReveal && unlocked && data?.vault && (
                <div className="absolute inset-0 z-50 bg-[#1d1738] overflow-y-auto no-scrollbar animate-pop reveal-print">
                  <div className="px-5 pt-6 pb-10">
                    <button onClick={() => setShowReveal(false)} className="float-right w-9 h-9 rounded-full bg-white/10 grid place-items-center active:scale-95 no-print"><X className="w-5 h-5" /></button>
                    <div className="text-center clear-both">
                      <p className="text-[10px] tracking-[0.3em] text-amber-300 font-black">THE MIRROR IS WHOLE</p>
                      <div className="mt-3"><MirrorMosaic pieces={14} size="lg" /></div>
                      <h2 className="font-display text-[28px] font-semibold leading-tight mt-4">Your Passion DNA ✨</h2>
                      <p className="text-white/55 text-sm mt-1">Only revealed now — so every answer along the way stayed honest.</p>
                    </div>

                    {/* DNA bars */}
                    <div className="mt-6 space-y-4">
                      {data.vault.top.map((s, i) => (
                        <div key={s.key} className="animate-pop" style={{ animationDelay: `${i * 0.15}s` }}>
                          <div className="flex items-end justify-between gap-2">
                            <p className="font-black text-[15px] leading-tight">{s.info.emoji} {s.info.label} {i === 0 && <span className="text-[10px] bg-amber-400 text-black px-2 py-0.5 rounded-full font-black align-middle ml-1">YOUR CORE VERB</span>}</p>
                            <p className="font-display text-3xl font-semibold shrink-0" style={{ color: s.info.color }}>{s.pct}%</p>
                          </div>
                          <div className="h-3.5 bg-white/10 rounded-full mt-1.5 overflow-hidden">
                            <div className="h-full rounded-full bar-anim" style={{ width: `${s.pct}%`, background: s.info.color, animationDelay: `${i * 0.15}s` }} />
                          </div>
                          <p className="text-white/55 text-xs mt-1 leading-snug">{s.info.blurb}</p>
                        </div>
                      ))}
                    </div>

                    {/* Reframing */}
                    <div className="mt-6 bg-gradient-to-br from-amber-400/20 via-rose-400/10 to-violet-500/20 border border-amber-300/30 rounded-[28px] p-5">
                      <p className="font-display text-lg font-semibold flex items-center gap-2">💛 Reframing Your “Bad Habits”</p>
                      <p className="text-white/85 text-sm leading-relaxed mt-2">{data.vault.dominant.reframe}</p>
                      {(() => {
                        const topRated = data.ratings.filter((r) => r.score >= 8).slice(0, 3);
                        if (!topRated.length) return null;
                        return (
                          <div className="mt-3.5 space-y-1.5">
                            {topRated.map((r) => {
                              const m = MEMES.find((x) => x.id === r.memeId);
                              return <p key={r.id} className="text-[13px] text-amber-100/85 leading-snug">✦ You rated “{m?.title || r.memeId}” <b>{r.score}/10</b> — that wasn&apos;t wasting time. That was evidence.</p>;
                            })}
                          </div>
                        );
                      })()}
                    </div>

                    {/* Majors */}
                    <div className="mt-5">
                      <p className="font-black flex items-center gap-2"><GraduationCap className="w-5 h-5 text-amber-300" /> Suggested Majors</p>
                      <div className="flex flex-wrap gap-2 mt-2.5">
                        {data.vault.dominant.majors.map((m) => <span key={m} className="bg-amber-400 text-black font-black text-sm px-3.5 py-2 rounded-full">{m}</span>)}
                        {data.vault.top[1] && <span className="bg-white/10 border border-white/20 font-black text-sm px-3.5 py-2 rounded-full">{data.vault.top[1].info.majors[0]}</span>}
                      </div>
                      <p className="text-white/50 text-xs mt-2">Your superpower: <b className="text-white/80">{data.vault.dominant.superpower}</b></p>
                    </div>

                    {/* Projects */}
                    <div className="mt-6">
                      <p className="font-black flex items-center gap-2"><Zap className="w-5 h-5 text-amber-300" /> 3 Projects You Can Start This Week</p>
                      <div className="space-y-3 mt-3">
                        {data.vault.dominant.projects.map((p, i) => (
                          <div key={p.title} className="bg-white/[0.06] border border-white/12 rounded-3xl p-4">
                            <p className="font-black text-sm"><span className="text-amber-300">{i + 1}.</span> {p.title}</p>
                            <p className="text-white/65 text-[13px] leading-snug mt-1">{p.desc}</p>
                            <p className="text-[12px] mt-2 bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-cyan-100/90">👉 First step: {p.firstStep}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Avoid */}
                    <div className="mt-5 bg-rose-500/10 border border-rose-300/25 rounded-3xl p-4">
                      <p className="font-black text-sm flex items-center gap-2">🤢 The “Vomit” List — paths that fight your wiring</p>
                      <ul className="mt-2 space-y-1.5">
                        {data.vault.dominant.avoid.map((a) => <li key={a} className="text-[13px] text-white/70 leading-snug">✕ {a}</li>)}
                      </ul>
                    </div>

                    {/* Evidence */}
                    <div className="mt-5 bg-black/30 border border-white/10 rounded-3xl p-4">
                      <p className="font-black text-sm flex items-center gap-2"><Eye className="w-4 h-4 text-cyan-300" /> What the Vault noticed (quietly)</p>
                      <div className="grid grid-cols-4 gap-2 mt-3 text-center">
                        {[
                          [String(data.ratings.length), "memes rated"],
                          [String(data.freezes.length), "freezes"],
                          [String(data.batteries.length), "battery logs"],
                          [String(data.peers.length), "360° voices"],
                        ].map(([n, l]) => (
                          <div key={l} className="bg-white/[0.05] rounded-2xl py-2.5"><p className="font-display text-xl font-semibold text-amber-200">{n}</p><p className="text-[10px] text-white/45 font-bold">{l}</p></div>
                        ))}
                      </div>
                      {data.peers[0] && (
                        <p className="text-[13px] text-white/65 leading-snug mt-3">👥 {data.peers[0].respondentName} said: “{(data.peers[0].answers as string[])[1] || (data.peers[0].answers as string[])[0]}”</p>
                      )}
                      <p className="text-[11px] text-white/40 mt-2.5 flex items-center gap-1.5"><Brain className="w-3.5 h-3.5" /> Built from Root-Action detection + depth/battery probes. Percentages exist only here, only now.</p>
                    </div>

                    <div className="flex gap-2 mt-6 no-print">
                      <button onClick={copySummary} className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-black font-black text-sm flex items-center justify-center gap-2 active:scale-[0.98]"><Copy className="w-4 h-4" /> Copy summary</button>
                      <button onClick={() => window.print()} className="flex-1 py-3.5 rounded-2xl bg-white/[0.08] border border-white/15 font-black text-sm flex items-center justify-center gap-2 active:scale-[0.98]"><FileDown className="w-4 h-4" /> Save / Print</button>
                    </div>
                    <button onClick={() => setShowReveal(false)} className="w-full mt-2.5 py-3 text-white/60 font-bold text-sm no-print">Back to my mirror</button>
                    <button onClick={startOver} className="w-full py-2 text-white/35 font-bold text-xs flex items-center justify-center gap-1.5 no-print"><RotateCcw className="w-3.5 h-3.5" /> Start over (new mirror)</button>
                    <p className="text-center text-[11px] text-white/30 mt-3 flex items-center justify-center gap-1.5"><Moon className="w-3.5 h-3.5" /> PassionLens · Your habits were never useless. They were data.</p>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
