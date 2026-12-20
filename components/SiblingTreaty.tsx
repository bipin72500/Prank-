"use client";

interface SiblingTreatyProps {
  disagreeCount: number;
  onDisagree: () => void;
  onSign: () => void;
}

const DISAGREE_LABELS = ["Disagree ❌", "Sure?", "Really?", "Nice try 😂"];

export default function SiblingTreaty({
  disagreeCount,
  onDisagree,
  onSign,
}: SiblingTreatyProps) {
  const disagreeLabel = DISAGREE_LABELS[disagreeCount] ?? "Disagree ❌";

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#07040d] px-4 py-8">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_25%,rgba(126,34,206,0.28),transparent_55%)]" />
      <section
        aria-labelledby="treaty-title"
        className="relative w-full max-w-md rounded-3xl border border-purple-400/35 bg-gradient-to-b from-[#24103d] to-[#10071f] p-6 shadow-[0_20px_60px_rgba(88,28,135,0.45)]"
      >
        <h1
          id="treaty-title"
          className="text-center text-2xl font-extrabold text-white"
        >
          Official Sibling Treaty 📜
        </h1>
        <p className="mt-2 text-center text-sm text-purple-200/75">
          Trophy unlock karne se pehle yahan sign karna padega 😌
        </p>

        <div className="mt-6 space-y-3">
          <label className="flex items-start gap-3 rounded-xl border border-purple-400/20 bg-purple-950/50 p-3 text-sm text-purple-50">
            <input
              type="checkbox"
              checked
              readOnly
              className="mt-0.5 accent-fuchsia-500"
            />
            <span>I admit Bipin is always right</span>
          </label>
          <label className="flex items-start gap-3 rounded-xl border border-purple-400/20 bg-purple-950/50 p-3 text-sm text-purple-50">
            <input
              type="checkbox"
              checked
              readOnly
              className="mt-0.5 accent-fuchsia-500"
            />
            <span>Next momos treat is on me</span>
          </label>
        </div>

        <button
          type="button"
          onClick={onSign}
          className="mt-6 w-full rounded-2xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-4 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-purple-700/30 transition hover:brightness-110 active:scale-[0.98]"
        >
          Sign &amp; Unlock Trophy 🏆
        </button>

        {disagreeCount < 4 && (
          <button
            type="button"
            onClick={onDisagree}
            style={{
              transform: `scale(${0.78 ** disagreeCount})`,
              opacity: 1 - disagreeCount * 0.22,
            }}
            className="mt-3 w-full rounded-2xl border border-purple-400/25 bg-purple-950/45 px-4 py-3 text-sm font-bold text-purple-200 transition-all duration-200"
          >
            {disagreeLabel}
          </button>
        )}
      </section>
    </main>
  );
}
