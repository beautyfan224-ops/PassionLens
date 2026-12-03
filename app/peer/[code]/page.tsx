"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Check, Heart, Send, Sparkles, Users } from "lucide-react";

const QUESTIONS = [
  "What is one weird habit or topic {NAME} does or talks about constantly?",
  "What do they do for hours without getting tired, even if it seems useless?",
  "If {NAME} was trapped in a room with only one thing to do, what would it be?",
  "What do they complain about or debate about the most?",
];

const RELATIONS = ["Friend", "Sibling", "Parent", "Teacher", "Other"];

export default function PeerPage({ params }: { params: { code: string } }) {
  const code = params.code;
  const [name, setName] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);
  const [respondent, setRespondent] = useState("");
  const [relation, setRelation] = useState("Friend");
  const [answers, setAnswers] = useState(["", "", "", ""]);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    fetch(`/api/peer?code=${encodeURIComponent(code)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => { if (alive) setName(d.name); })
      .catch(() => { if (alive) setInvalid(true); });
    return () => { alive = false; };
  }, [code]);

  function setAnswer(i: number, v: string) {
    setAnswers((a) => a.map((x, j) => (j === i ? v : x)));
  }

  async function submit() {
    if (sending) return;
    setError("");
    if (!respondent.trim()) { setError("Your name first — they'll want to know who spilled. 😄"); return; }
    if (answers.some((a) => !a.trim())) { setError("All four answers, please — honest beats short."); return; }
    setSending(true);
    try {
      const r = await fetch("/api/peer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, respondentName: respondent.trim(), relation, answers }),
      });
      if (!r.ok) {
        const d = await r.json().catch(() => ({}));
        throw new Error(d.error || "failed");
      }
      setSent(true);
    } catch (e) {
      setError(e instanceof Error && e.message !== "failed" ? e.message : "Couldn't send — try again.");
    } finally {
      setSending(false);
    }
  }

  // ── States ──────────────────────────────────────────────────────────────
  if (invalid) {
    return (
      <Shell>
        <div className="text-center animate-pop">
          <div className="text-6xl">🫥</div>
          <h1 className="font-display text-2xl font-semibold mt-4">This mirror link doesn&apos;t glow</h1>
          <p className="text-white/60 text-sm mt-2 leading-relaxed max-w-[300px] mx-auto">Ask your friend to resend their PassionLens link — codes look like <b className="text-amber-200">XK7M2QZ</b>.</p>
        </div>
      </Shell>
    );
  }

  if (sent) {
    return (
      <Shell>
        <div className="text-center animate-pop">
          <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-emerald-300 to-cyan-400 grid place-items-center text-4xl shadow-xl shadow-emerald-500/25">✅</div>
          <h1 className="font-display text-2xl font-semibold mt-5">Reflection sent!</h1>
          <p className="text-white/65 text-sm mt-2 leading-relaxed max-w-[320px] mx-auto">
            Your four answers just joined {name || "their"} 360° Mirror. No account, no score, no drama — just your honest take.
          </p>
          <div className="mt-5 inline-flex items-center gap-2 bg-white/[0.07] border border-white/12 rounded-full px-4 py-2.5 text-xs font-black text-amber-200">
            <Sparkles className="w-4 h-4" /> You can close this tab now
          </div>
          <p className="text-white/40 text-xs mt-6 flex items-center justify-center gap-1.5"><Heart className="w-3.5 h-3.5 text-rose-300" /> Honest beats flattering, every time.</p>
        </div>
      </Shell>
    );
  }

  if (!name) {
    return (
      <Shell>
        <div className="text-center">
          <div className="text-5xl animate-wiggle inline-block">🪞</div>
          <p className="text-white/50 text-sm mt-3">Finding your friend&apos;s mirror…</p>
        </div>
      </Shell>
    );
  }

  const filled = answers.filter((a) => a.trim()).length;

  return (
    <Shell>
      <div className="animate-pop">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto rounded-[22px] bg-gradient-to-br from-amber-300 via-orange-400 to-rose-500 grid place-items-center text-3xl shadow-lg shadow-orange-500/30 animate-floaty">👥</div>
          <p className="text-[10px] tracking-[0.3em] text-amber-300 font-black mt-4">THE 360° MIRROR</p>
          <h1 className="font-display text-[26px] leading-tight font-semibold mt-2">
            {name} sees a pattern.<br />Maybe you do too.
          </h1>
          <p className="text-white/60 text-sm mt-2 leading-relaxed">
            Four honest questions. <b className="text-amber-200">No account needed</b> — about 2 minutes. Flattery is boring; truth is useful.
          </p>
        </div>

        {/* progress */}
        <div className="h-2 bg-white/10 rounded-full mt-5 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-amber-300 to-orange-400 rounded-full transition-all duration-500" style={{ width: `${(filled / 4) * 100}%` }} />
        </div>
        <p className="text-[11px] text-white/40 font-bold mt-1.5 text-right">{filled}/4 answered</p>

        {/* who are you */}
        <div className="bg-white/[0.05] border border-white/10 rounded-3xl p-4 mt-4">
          <p className="font-black text-sm">First — who&apos;s answering? 🕵️</p>
          <input value={respondent} onChange={(e) => setRespondent(e.target.value)} maxLength={40}
            placeholder="Your name or nickname"
            className="w-full mt-3 bg-black/30 border border-white/15 rounded-2xl px-4 py-3.5 text-sm outline-none focus:border-amber-300 placeholder:text-white/30 font-bold" />
          <div className="flex flex-wrap gap-1.5 mt-3">
            {RELATIONS.map((r) => (
              <button key={r} onClick={() => setRelation(r)}
                className={`text-[11px] font-bold px-3 py-2 rounded-full border transition active:scale-95 ${relation === r ? "bg-amber-400 text-black border-amber-300" : "bg-black/25 border-white/15 text-white/75"}`}>
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* questions */}
        <div className="space-y-3 mt-4">
          {QUESTIONS.map((q, i) => (
            <div key={i} className="bg-white/[0.05] border border-white/10 rounded-3xl p-4">
              <p className="font-black text-[13px] leading-snug flex gap-2.5">
                <span className="shrink-0 w-6 h-6 rounded-full bg-gradient-to-br from-amber-300 to-orange-400 text-black grid place-items-center text-[11px] font-black">{i + 1}</span>
                <span className="text-white/85 pt-0.5">{q.replace("{NAME}", name)}</span>
              </p>
              <textarea value={answers[i]} onChange={(e) => setAnswer(i, e.target.value)} rows={2} maxLength={400}
                placeholder={i === 0 ? "e.g. 'Will redesign every app on your phone out loud…'" : "One honest sentence is perfect…"}
                className="w-full mt-3 bg-black/30 border border-white/15 rounded-2xl px-3.5 py-3 text-sm outline-none focus:border-amber-300 placeholder:text-white/30 resize-none" />
            </div>
          ))}
        </div>

        {error && (
          <p className="text-rose-300 text-xs font-bold mt-3 text-center animate-pop">⚠️ {error}</p>
        )}

        <button onClick={submit} disabled={sending}
          className="w-full mt-5 py-4 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-black font-black flex items-center justify-center gap-2 active:scale-[0.98] transition shadow-lg shadow-orange-500/25 disabled:opacity-60">
          {sending ? "Sending your reflection…" : <>Send my reflection <Send className="w-4 h-4" /></>}
        </button>

        <p className="text-center text-[11px] text-white/35 mt-3 leading-relaxed">
          Answers go straight into {name}&apos;s Hidden Vault.<br />No profile, no password, no follow-up emails.
        </p>

        <a href="/" className="mt-5 flex items-center justify-center gap-1.5 text-xs font-bold text-white/45 hover:text-white/60">
          Get your own mirror <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </div>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] bg-[#17122b] relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-violet-600/25 blur-3xl" />
        <div className="absolute top-1/3 -right-32 w-96 h-96 rounded-full bg-amber-500/15 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 rounded-full bg-cyan-500/15 blur-3xl" />
      </div>
      <div className="relative z-10 w-full max-w-[430px] mx-auto min-h-[100dvh] bg-[#1d1738] sm:my-0 sm:border-x sm:border-white/10 px-5 pt-10 pb-12">
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-300 to-orange-500 grid place-items-center text-base">🪞</div>
          <p className="font-display font-semibold text-sm">PassionLens</p>
          <span className="text-white/30 text-[10px] font-black ml-1 bg-white/[0.06] border border-white/10 px-2 py-0.5 rounded-full flex items-center gap-1"><Users className="w-3 h-3" /> 360°</span>
        </div>
        {children}
        <p className="text-center text-[10px] text-white/25 mt-8 flex items-center justify-center gap-1.5">
          <Check className="w-3 h-3" /> No boring tests. Ever.
        </p>
      </div>
    </div>
  );
}
