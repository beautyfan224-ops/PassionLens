import { NextRequest, NextResponse } from "next/server";
import {
  getProfile, addRating, addFreeze, addBattery, addProbe, addChat,
  touchActiveDay, addPiece, resetProfile,
} from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const profileId = String(body.profileId ?? "");
    const profile = getProfile(profileId);
    if (!profile) return NextResponse.json({ error: "unknown profile" }, { status: 404 });

    const type = String(body.type ?? "");
    let gained = false;

    switch (type) {
      case "rating": {
        addRating({
          profileId,
          memeId: String(body.memeId ?? ""),
          category: String(body.category ?? ""),
          verb: body.verb ? String(body.verb) : null,
          score: Number(body.score ?? 5),
          thought: body.thought ? String(body.thought).slice(0, 500) : null,
        });
        break;
      }
      case "freeze": {
        addFreeze({
          profileId,
          text: String(body.text ?? "").slice(0, 500),
          chip: body.chip ? String(body.chip) : null,
          slot: String(body.slot ?? "Afternoon"),
        });
        break;
      }
      case "battery": {
        addBattery({
          profileId,
          choice: String(body.choice ?? ""),
          note: body.note ? String(body.note).slice(0, 300) : null,
        });
        break;
      }
      case "probe": {
        addProbe({
          profileId,
          probeId: String(body.probeId ?? ""),
          verb: String(body.verb ?? "analyze"),
          depth: Number(body.depth ?? 0),
          battery: String(body.battery ?? "vomit"),
        });
        break;
      }
      case "chat": {
        addChat({ profileId, role: "user", content: String(body.message ?? "").slice(0, 2000) });
        break;
      }
      case "simulateTomorrow": {
        const r = addPiece(profileId, 1);
        gained = r.gained;
        break;
      }
      case "simulateFull": {
        const r = addPiece(profileId, 14); // addPiece caps at 14
        gained = r.gained;
        break;
      }
      case "startOver": {
        resetProfile(profileId);
        break;
      }
      default:
        return NextResponse.json({ error: "unknown activity type" }, { status: 400 });
    }

    // every real activity marks an active day (may glow a new mirror piece)
    if (!type.startsWith("simulate") && type !== "startOver") {
      const t = touchActiveDay(profileId);
      gained = gained || t.gained;
    }

    return NextResponse.json({ ok: true, gained });
  } catch (e) {
    console.error("[api/activity]", e);
    return NextResponse.json({ error: "activity failed" }, { status: 500 });
  }
}
