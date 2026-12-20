"use client";

import { TOTAL_ROUNDS } from "@/config/boniLore";

interface ChatHeaderProps {
  sisterName: string;
  isTyping: boolean;
  round: number;
  bhaiScore: number;
  sisterScore: number;
  muted: boolean;
  penaltyToast: string | null;
  onToggleMute: () => void;
}

export default function ChatHeader({
  sisterName,
  isTyping,
  round,
  bhaiScore,
  sisterScore,
  muted,
  penaltyToast,
  onToggleMute,
}: ChatHeaderProps) {
  const displayRound = Math.min(round, TOTAL_ROUNDS);

  return (
    <header className="sticky top-0 z-20 border-b border-purple-500/20 bg-[#120822]/95 backdrop-blur-md">
      {/* WhatsApp-style top bar */}
      <div className="mx-auto flex max-w-xl items-center justify-between px-3.5 py-2.5">
        <div className="flex items-center gap-3">
          {/* Bipin avatar */}
          <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-fuchsia-700 text-lg shadow-inner ring-2 ring-purple-400/30">
            <span>😎</span>
            <span
              aria-hidden="true"
              className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#120822]"
            />
          </div>

          <div className="leading-tight">
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-bold text-white">Bipin 💀</h2>
              <span className="rounded-full bg-purple-500/20 px-2 py-0.5 text-[10px] font-semibold text-purple-200">
                R{displayRound}/{TOTAL_ROUNDS}
              </span>
            </div>
            <p
              className={`text-xs font-medium transition-colors ${
                isTyping ? "text-fuchsia-300" : "text-emerald-400/90"
              }`}
            >
              {isTyping ? "typing..." : "online"}
            </p>
          </div>
        </div>

        {/* Sound mute toggle */}
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? "Unmute chat sounds" : "Mute chat sounds"}
          title={muted ? "Unmute sounds" : "Mute sounds"}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-purple-500/25 bg-purple-950/60 text-base text-purple-100 transition hover:bg-purple-900/70 active:scale-95"
        >
          {muted ? "🔇" : "🔊"}
        </button>
      </div>

      {/* Rigged live scoreboard strip */}
      <div className="relative border-t border-purple-500/15 bg-[#0c0518]/90 px-3.5 py-1.5">
        <div className="mx-auto flex max-w-xl items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 font-bold text-purple-200">
            <span className="text-[11px] uppercase tracking-wider text-purple-400">
              Score
            </span>
            <span className="rounded-md bg-purple-600/25 px-2 py-0.5 text-purple-100">
              Bipin {bhaiScore}
            </span>
            <span className="text-purple-400/70">vs</span>
            <span className="rounded-md bg-fuchsia-950/70 px-2 py-0.5 text-fuchsia-200">
              {sisterName} {sisterScore}
            </span>
          </div>

          <span className="text-[10px] font-medium text-purple-300/60">
            Roast Dept. Live ⚖️
          </span>
        </div>

        {/* Floating rigged penalty toast */}
        {penaltyToast && (
          <div
            key={penaltyToast + String(bhaiScore) + String(sisterScore)}
            className="animate-penalty-toast pointer-events-none absolute left-1/2 top-full z-30 mt-2 -translate-x-1/2 whitespace-nowrap rounded-full border border-rose-400/40 bg-rose-950/95 px-3.5 py-1 text-xs font-bold text-rose-200 shadow-lg"
          >
            🚨 {penaltyToast}
          </div>
        )}
      </div>
    </header>
  );
}
