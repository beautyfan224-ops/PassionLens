# 🪞 PassionLens — PWA

> *Unmask your daily habits into your genuine university passion.*

A complete, installable Progressive Web App built around the original PassionLens
phone-app UI. No boring tests, no essays — 3 minutes a day of memes, Freeze!
moments and honest vents while the Hidden Vault quietly connects the dots.

## Run

```bash
npm install
npm run build && npm start   # production (what's running now on :3000)
# or
npm run dev                  # development
```

## What's inside

| Path | Purpose |
|---|---|
| `app/page.tsx` | **The core UI** — your exact component (surgical bug-fixes only) |
| `app/peer/[code]/page.tsx` | Friend-facing 360° questionnaire (no account needed) |
| `app/layout.tsx` | PWA metadata, manifest, theme-color, service-worker registration |
| `app/globals.css` | Tailwind + all custom animations (`animate-shard`, `pulse-ring`, slider, safe-areas, print) |
| `lib/vault.ts` | 12 meme cards, 4 deep-dive probes, 6 Passion profiles, Root-Action scoring |
| `lib/store.ts` | File-backed persistence (`.data/db.json`) — mirror pieces, streak-free day logic |
| `app/api/*` | `profile` · `state` · `activity` · `chat` · `peer` |
| `public/manifest.json` | Install manifest (standalone, portrait, shortcuts) |
| `public/sw.js` | Service worker — offline app shell, network-only for APIs |
| `public/icons/` | 192 · 512 · maskable-512 · apple-touch-icon |

## Features (every button works)

- **Onboarding** → creates a profile stored on-device (`localStorage`) + server
- **Mosaic Mirror** → 14 pieces, one glows per active day, no streak trauma
- **Memes** → swipe/arrow cards, 1–10 relatability slider, optional thought
- **Freeze!** → chips + textarea + voice note (Web Speech API with graceful fallback)
- **8 PM Battery check-in** → choice + note
- **Deep-Dive Probes** → 3-stage go-deeper flow ending in ⚡/🤢 battery verdict
- **Silent Mirror chat** → local rule-based reflector, typing indicator, prompt chips
- **360° Link** → copy / WhatsApp / native share + live peer questionnaire
- **Hidden Vault** → percentages sealed until 14/14; reveal with bars, reframes,
  majors, projects, vomit-list, evidence stats, copy-summary & print-to-PDF
- **Preview controls** → simulate tomorrow (+1 piece) / fast-forward to reveal

## PWA

Installable via browser "Add to Home Screen": standalone display, dark theme
(#17122b), generated mosaic-mirror icon set, offline shell caching, and
`?tab=` deep links for home-screen shortcuts.
