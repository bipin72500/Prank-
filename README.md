# BONI vs BIPIN — THE ROAST BATTLE 💀

Lightweight, mobile-first Next.js (App Router) + TypeScript + Tailwind CSS web app where Bipin, a sarcastic Indian older brother, roasts his sister in casual WhatsApp Hinglish across 14 escalating rounds.

## Quick Start

```bash
npm install
cp .env.example .env.local
# Add your GEMINI_API_KEY in .env.local (optional — automatic local fallback works offline too!)
npm run dev
```

Open `http://localhost:3000` (defaults to **BONI**) or personalize the sister's name via URL query:

```
http://localhost:3000/?name=Riya
```

## Customizing Inside Jokes & Topics

Edit `config/boniLore.ts`:
- `insideJokes`: Add or edit your own sibling inside jokes.
- `KILLER_OPENERS`: Hardcoded instant-start opening questions (0ms transition, zero API delay).
- `BANTER_TOPICS`: 28 non-repeating topics across `warmup` (Rounds 1–4), `drama_check` (Rounds 5–10), and `savage_finale` (Rounds 11–14).

## Architecture

- **Frontend**: Pure CSS animations (`app/globals.css`), dark purple/black WhatsApp-style chat UI (`components/`), Web Audio API pop sounds (`lib/sound.ts`), `localStorage` auto-save, rigged live scoreboard, Round 7 fake deleted-message gag, six one-time prank mechanics, toggleable `"Excuse chahiye? 💡"` reply chips, and HTML5 Canvas PNG export (`lib/reportCardCanvas.ts`).
- **Backend**:
  - `app/api/roast/route.ts`: Uses `gemini-2.5-flash` via `@google/genai` with a 10-message sliding window, `maxOutputTokens: 200`, `thinkingBudget: 0`, strict JSON schema, and automatic fallback to `lib/fallbackEngine.ts`.
  - `app/api/summary/route.ts`: Uses `gemini-2.5-flash` to generate the end-of-battle Roast Report Card, with a local fallback (`Official Title`, `Biggest Excuse`, `Best Comeback`, `Bipin's Final Verdict`).
