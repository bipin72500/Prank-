"use client";

import { downloadRoastReportCard } from "@/lib/reportCardCanvas";
import type { RoastReportCard } from "@/lib/types";

interface TrophyScreenProps {
  sisterName: string;
  bhaiScore: number;
  sisterScore: number;
  reportCard: RoastReportCard | null;
  loadingSummary: boolean;
  onPlayAgain: () => void;
}

export default function TrophyScreen({
  sisterName,
  bhaiScore,
  sisterScore,
  reportCard,
  loadingSummary,
  onPlayAgain,
}: TrophyScreenProps) {
  const handleDownload = () => {
    if (!reportCard) return;
    downloadRoastReportCard({
      sisterName,
      bhaiScore,
      sisterScore,
      reportCard,
    });
  };

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#07040d] px-4 py-8">
      {/* Ambient trophy glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-purple-600/25 blur-3xl animate-pulse-glow"
      />

      <div className="relative z-10 w-full max-w-md rounded-3xl border border-purple-500/30 bg-gradient-to-b from-[#170b2c]/95 to-[#0c0518]/95 p-6 shadow-[0_20px_60px_rgba(88,28,135,0.4)]">
        {/* Trophy icon */}
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-400/35 bg-amber-500/15 text-4xl shadow-inner animate-float-gift">
            🏆
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            CONGRATULATIONS {sisterName}! 🏆
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-purple-100/90">
            Aaj tune Bipin se behas karne ki koshish ki. Result:{" "}
            <span className="font-extrabold text-fuchsia-300">
              Result: Bipin 1 - {sisterName} 0 😂
            </span>{" "}
            Lekin kal phir milenge. Roasting department kabhi band nahi hota!
          </p>

          <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-purple-500/25 bg-purple-950/60 px-3 py-1 text-[11px] font-semibold text-purple-200/80">
            <span>Final Rigged Scoreboard:</span>
            <span className="text-purple-100">
              Bipin {bhaiScore} – {sisterName} {sisterScore}
            </span>
          </div>
        </div>

        {/* Roast Report Card */}
        <section className="mt-6 rounded-2xl border border-purple-500/25 bg-[#120822] p-4">
          <div className="mb-3 flex items-center justify-between border-b border-purple-500/15 pb-2">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-purple-300">
              Roast Report Card 💀
            </span>
            <span className="rounded-full bg-purple-600/25 px-2 py-0.5 text-[10px] font-semibold text-purple-200">
              Certified by Bipin
            </span>
          </div>

          {loadingSummary || !reportCard ? (
            <div className="space-y-3 py-4 text-center">
              <div className="flex justify-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-purple-400 animate-typing-dot" />
                <span
                  className="h-2 w-2 rounded-full bg-fuchsia-400 animate-typing-dot"
                  style={{ animationDelay: "0.15s" }}
                />
                <span
                  className="h-2 w-2 rounded-full bg-purple-300 animate-typing-dot"
                  style={{ animationDelay: "0.3s" }}
                />
              </div>
              <p className="text-xs text-purple-200/75">
                Bipin tera official Roast Report Card sign kar raha hai...
              </p>
            </div>
          ) : (
            <dl className="space-y-3 text-left">
              <div className="rounded-xl bg-purple-950/50 p-3">
                <dt className="text-[10px] font-bold uppercase tracking-wider text-fuchsia-300">
                  🏅 Official Title
                </dt>
                <dd className="mt-0.5 text-sm font-bold text-white">
                  {reportCard.officialTitle}
                </dd>
              </div>

              <div className="rounded-xl bg-purple-950/50 p-3">
                <dt className="text-[10px] font-bold uppercase tracking-wider text-purple-300">
                  🎭 Biggest Excuse
                </dt>
                <dd className="mt-0.5 text-sm text-purple-50">
                  {reportCard.biggestExcuse}
                </dd>
              </div>

              <div className="rounded-xl bg-purple-950/50 p-3">
                <dt className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                  🔥 Best Comeback
                </dt>
                <dd className="mt-0.5 text-sm text-purple-50">
                  {reportCard.bestComeback}
                </dd>
              </div>

              <div className="rounded-xl bg-purple-950/50 p-3">
                <dt className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  ⚖️ Bipin&apos;s Final Verdict
                </dt>
                <dd className="mt-0.5 text-sm text-purple-50">
                  {reportCard.finalVerdict}
                </dd>
              </div>
            </dl>
          )}
        </section>

        {/* Action buttons */}
        <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            disabled={loadingSummary || !reportCard}
            onClick={handleDownload}
            className="rounded-2xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-4 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-purple-700/30 transition hover:brightness-110 active:scale-[0.98] disabled:opacity-50"
          >
            Download Card 📸
          </button>

          <button
            type="button"
            onClick={onPlayAgain}
            className="rounded-2xl border border-purple-400/35 bg-purple-950/60 px-4 py-3.5 text-sm font-extrabold text-purple-100 transition hover:bg-purple-900/70 active:scale-[0.98]"
          >
            PLAY AGAIN 🔄
          </button>
        </div>
      </div>
    </main>
  );
}
