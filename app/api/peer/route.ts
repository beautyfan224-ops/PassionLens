import { NextRequest, NextResponse } from "next/server";
import { getProfileByInvite, addPeer } from "@/lib/store";

// GET /api/peer?code=XXXX → public info for the invite page
export async function GET(req: NextRequest) {
  try {
    const code = (req.nextUrl.searchParams.get("code") || "").toUpperCase();
    const profile = getProfileByInvite(code);
    if (!profile) return NextResponse.json({ error: "invalid link" }, { status: 404 });
    return NextResponse.json({ name: profile.displayName.split(" ")[0] });
  } catch (e) {
    console.error("[api/peer GET]", e);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}

// POST /api/peer → submit the 4 answers (no account needed)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code = String(body.code ?? "").toUpperCase();
    const profile = getProfileByInvite(code);
    if (!profile) return NextResponse.json({ error: "invalid link" }, { status: 404 });

    const respondentName = String(body.respondentName ?? "").trim().slice(0, 40);
    const relation = String(body.relation ?? "").trim().slice(0, 40);
    const answers = Array.isArray(body.answers)
      ? body.answers.map((a: unknown) => String(a).trim().slice(0, 400))
      : [];
    if (!respondentName || answers.filter((a: string) => a).length < 3) {
      return NextResponse.json({ error: "Please answer all four questions." }, { status: 400 });
    }

    addPeer({
      profileId: profile.id,
      respondentName,
      relation: relation || "Friend",
      answers: answers.slice(0, 4),
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[api/peer POST]", e);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
