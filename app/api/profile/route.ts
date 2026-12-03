import { NextRequest, NextResponse } from "next/server";
import { createProfile } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const displayName = String(body.displayName ?? "").trim().slice(0, 40) || "Friend";
    const ageBracket = String(body.ageBracket ?? "14-18");
    const userType = String(body.userType ?? "A") === "B" ? "B" : "A";
    const profile = createProfile(displayName, ageBracket, userType);
    return NextResponse.json({ profile });
  } catch (e) {
    console.error("[api/profile]", e);
    return NextResponse.json({ error: "Could not create profile" }, { status: 500 });
  }
}
