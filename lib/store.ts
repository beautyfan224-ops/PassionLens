// ── PassionLens · file-backed store (no external DB required) ──────────────
import fs from "fs";
import path from "path";
import crypto from "crypto";

export interface Profile {
  id: string;
  displayName: string;
  ageBracket: string;
  userType: string;
  inviteCode: string;
  mirrorPieces: number;
  lastActiveDate?: string | null;
}
interface Rating { id: string; profileId: string; memeId: string; category: string; verb: string | null; score: number; thought: string | null; createdAt: string }
interface Freeze { id: string; profileId: string; text: string; chip: string | null; slot: string; createdAt: string }
interface Battery { id: string; profileId: string; choice: string; note: string | null; createdAt: string }
interface ChatMsg { id: string; profileId: string; role: string; content: string; createdAt: string }
interface Peer { id: string; profileId: string; respondentName: string; relation: string; answers: string[]; createdAt: string }
interface ProbeLog { id: string; profileId: string; probeId: string; verb: string; depth: number; battery: string; createdAt: string }

interface DB {
  profiles: Record<string, Profile>;
  byInvite: Record<string, string>;
  ratings: Rating[];
  freezes: Freeze[];
  batteries: Battery[];
  chats: ChatMsg[];
  peers: Peer[];
  probes: ProbeLog[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "db.json");

const EMPTY: DB = {
  profiles: {}, byInvite: {},
  ratings: [], freezes: [], batteries: [], chats: [], peers: [], probes: [],
};

function load(): DB {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, "utf8");
      return { ...EMPTY, ...(JSON.parse(raw) as DB) };
    }
  } catch { /* corrupted → start fresh */ }
  return { ...EMPTY };
}

function save(db: DB) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf8");
  } catch (e) {
    console.error("[store] save failed:", e);
  }
}

export function todayStr(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function daysBetween(a: string, b: string): number {
  const da = new Date(a + "T00:00:00");
  const db = new Date(b + "T00:00:00");
  return Math.round((db.getTime() - da.getTime()) / 86400000);
}

export function createProfile(displayName: string, ageBracket: string, userType: string): Profile {
  const db = load();
  const id = crypto.randomUUID();
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let inviteCode = "";
  do {
    inviteCode = Array.from({ length: 7 }, () => alphabet[crypto.randomInt(alphabet.length)]).join("");
  } while (db.byInvite[inviteCode]);

  const today = todayStr();
  const profile: Profile = {
    id,
    displayName: displayName.slice(0, 40) || "Friend",
    ageBracket,
    userType,
    inviteCode,
    mirrorPieces: 1,
    lastActiveDate: today,
  };
  db.profiles[id] = profile;
  db.byInvite[inviteCode] = id;
  save(db);
  return profile;
}

export function getProfile(id: string): Profile | null {
  return load().profiles[id] || null;
}

export function getProfileByInvite(code: string): Profile | null {
  const db = load();
  const id = db.byInvite[code];
  return id ? db.profiles[id] || null : null;
}

/** Register today's activity: glows +1 mirror piece when it's a brand-new active day. */
export function touchActiveDay(profileId: string): { gained: boolean } {
  const db = load();
  const p = db.profiles[profileId];
  if (!p) return { gained: false };
  const today = todayStr();
  let gained = false;
  if (p.lastActiveDate !== today) {
    const last = p.lastActiveDate;
    // count a new piece only when real days actually passed (ignore future dates from previews)
    if (!last || last < today) {
      if (p.mirrorPieces < 14) {
        p.mirrorPieces += 1;
        gained = p.mirrorPieces >= 1;
      }
    }
    p.lastActiveDate = today;
    db.profiles[profileId] = p;
    save(db);
  }
  return { gained };
}

export function addPiece(profileId: string, n = 1): { gained: boolean } {
  const db = load();
  const p = db.profiles[profileId];
  if (!p) return { gained: false };
  const before = p.mirrorPieces;
  p.mirrorPieces = Math.min(14, Math.max(0, p.mirrorPieces + n));
  db.profiles[profileId] = p;
  save(db);
  return { gained: p.mirrorPieces > before };
}

export function resetProfile(profileId: string) {
  const db = load();
  const p = db.profiles[profileId];
  if (!p) return;
  db.ratings = db.ratings.filter((r) => r.profileId !== profileId);
  db.freezes = db.freezes.filter((r) => r.profileId !== profileId);
  db.batteries = db.batteries.filter((r) => r.profileId !== profileId);
  db.chats = db.chats.filter((r) => r.profileId !== profileId);
  db.peers = db.peers.filter((r) => r.profileId !== profileId);
  db.probes = db.probes.filter((r) => r.profileId !== profileId);
  p.mirrorPieces = 1;
  p.lastActiveDate = todayStr();
  db.profiles[profileId] = p;
  save(db);
}

function uid() { return crypto.randomUUID(); }

export function addRating(r: Omit<Rating, "id" | "createdAt" | "profileId"> & { profileId: string }) {
  const db = load();
  db.ratings.push({ ...r, id: uid(), createdAt: new Date().toISOString() });
  save(db);
}
export function addFreeze(r: Omit<Freeze, "id" | "createdAt" | "profileId"> & { profileId: string }) {
  const db = load();
  db.freezes.push({ ...r, id: uid(), createdAt: new Date().toISOString() });
  save(db);
}
export function addBattery(r: Omit<Battery, "id" | "createdAt" | "profileId"> & { profileId: string }) {
  const db = load();
  db.batteries.push({ ...r, id: uid(), createdAt: new Date().toISOString() });
  save(db);
}
export function addChat(r: Omit<ChatMsg, "id" | "createdAt" | "profileId"> & { profileId: string }) {
  const db = load();
  db.chats.push({ ...r, id: uid(), createdAt: new Date().toISOString() });
  save(db);
}
export function addProbe(r: Omit<ProbeLog, "id" | "createdAt" | "profileId"> & { profileId: string }) {
  const db = load();
  db.probes.push({ ...r, id: uid(), createdAt: new Date().toISOString() });
  save(db);
}
export function addPeer(r: Omit<Peer, "id" | "createdAt" | "profileId"> & { profileId: string }) {
  const db = load();
  db.peers.push({ ...r, id: uid(), createdAt: new Date().toISOString() });
  save(db);
}

export function getState(profileId: string) {
  const db = load();
  const profile = db.profiles[profileId];
  if (!profile) return null;

  const byNewest = <T extends { createdAt: string }>(arr: T[]) =>
    [...arr].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const ratings = byNewest(db.ratings.filter((r) => r.profileId === profileId));
  const freezes = byNewest(db.freezes.filter((r) => r.profileId === profileId));
  const batteries = byNewest(db.batteries.filter((r) => r.profileId === profileId));
  const chats = db.chats.filter((r) => r.profileId === profileId); // keep chronological
  const peers = byNewest(db.peers.filter((r) => r.profileId === profileId));
  const probes = db.probes.filter((r) => r.profileId === profileId);

  const today = todayStr();
  let daysMissed = 0;
  if (profile.lastActiveDate && profile.lastActiveDate < today) {
    daysMissed = Math.max(0, daysBetween(profile.lastActiveDate, today) - 1);
  }

  const unlocked = profile.mirrorPieces >= 14;

  return {
    profile,
    ratings: ratings.map(({ profileId: _p, ...rest }) => rest),
    freezes: freezes.map(({ profileId: _p, ...rest }) => rest),
    batteries: batteries.map(({ profileId: _p, ...rest }) => rest),
    chats: chats.map(({ profileId: _p, ...rest }) => rest),
    peers: peers.map(({ profileId: _p, ...rest }) => rest),
    probes: probes.map(({ profileId: _p, ...rest }) => rest),
    unlocked,
    daysMissed,
    today,
  };
}
