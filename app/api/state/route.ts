import { NextRequest, NextResponse } from "next/server";
import { getState } from "@/lib/store";
import { computeVault } from "@/lib/vault";

export async function GET(req: NextRequest) {
  try {
    const profileId = req.nextUrl.searchParams.get("profileId") || "";
    const state = getState(profileId);
    if (!state) return NextResponse.json({ error: "unknown profile" }, { status: 404 });

    // The Vault computes percentages, but they only travel with the response
    // once the 14-piece mirror is whole. Sealed otherwise — by design.
    const vault = state.unlocked
      ? computeVault({
          ratings: state.ratings,
          freezes: state.freezes,
          batteries: state.batteries,
          probes: state.probes,
          peers: state.peers,
          chats: state.chats,
        })
      : null;

    return NextResponse.json({ ...state, vault });
  } catch (e) {
    console.error("[api/state]", e);
    return NextResponse.json({ error: "state failed" }, { status: 500 });
  }
}
