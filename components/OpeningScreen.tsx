"use client";

interface OpeningScreenProps {
  sisterName: string;
  onStart: () => void;
}

export default function OpeningScreen({
  sisterName,
  onStart,
}: OpeningScreenProps) {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#07040d] px-6 py-10 text-center">
      {/* Ambient dark purple radial glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-purple-600/25 blur-3xl animate-pulse-glow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-fuchsia-700/20 blur-3xl"
      />

      <div className="relative z-10 flex w-full max-w-sm flex-col items-center">
        {/* Top pill badge */}
        <span className="mb-8 inline-flex items-center gap-1.5 rounded-full border border-purple-500/30 bg-purple-950/60 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-purple-200/90 backdrop-blur-sm">
          <span>{sisterName} vs BIPIN</span>
          <span className="text-purple-400">•</span>
          <span>THE ROAST BATTLE 💀</span>
        </span>

        {/* Floating animated pure-CSS gift box */}
        <div className="relative mb-8 flex items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute h-36 w-36 rounded-full bg-purple-500/30 blur-2xl animate-pulse-glow"
          />
          <button
            type="button"
            onClick={onStart}
            aria-label="Open the battle gift box"
            className="group relative cursor-pointer focus:outline-none"
          >
            <svg
              viewBox="0 0 160 160"
              className="h-36 w-36 drop-shadow-[0_14px_30px_rgba(168,85,247,0.45)] animate-float-gift transition-transform duration-200 group-active:scale-95"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Box base */}
              <rect
                x="28"
                y="68"
                width="104"
                height="74"
                rx="14"
                fill="url(#boxGrad)"
                stroke="#c084fc"
                strokeWidth="2.5"
              />
              {/* Vertical ribbon on base */}
              <rect x="70" y="68" width="20" height="74" fill="url(#ribbonGrad)" />
              {/* Subtle shine */}
              <rect
                x="36"
                y="78"
                width="10"
                height="52"
                rx="5"
                fill="white"
                fillOpacity="0.12"
              />

              {/* Animated lid + bow */}
              <g className="animate-lid-bounce">
                <rect
                  x="20"
                  y="46"
                  width="120"
                  height="26"
                  rx="8"
                  fill="url(#lidGrad)"
                  stroke="#d8b4fe"
                  strokeWidth="2.5"
                />
                <rect x="70" y="46" width="20" height="26" fill="url(#ribbonGrad)" />
                {/* Left bow loop */}
                <path
                  d="M78 46C62 46 44 35 48 22C52 10 70 22 78 42"
                  fill="url(#ribbonGrad)"
                  stroke="#f5d0fe"
                  strokeWidth="2"
                />
                {/* Right bow loop */}
                <path
                  d="M82 46C98 46 116 35 112 22C108 10 90 22 82 42"
                  fill="url(#ribbonGrad)"
                  stroke="#f5d0fe"
                  strokeWidth="2"
                />
                {/* Center knot */}
                <circle cx="80" cy="44" r="7" fill="#f0abfc" />
              </g>

              {/* Sparkles */}
              <circle cx="22" cy="30" r="3" fill="#e9d5ff" opacity="0.85" />
              <circle cx="140" cy="36" r="2.5" fill="#f0abfc" opacity="0.9" />
              <circle cx="142" cy="110" r="2" fill="#c084fc" opacity="0.7" />

              <defs>
                <linearGradient id="boxGrad" x1="28" y1="68" x2="132" y2="142" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#4c1d95" />
                  <stop offset="1" stopColor="#1e1038" />
                </linearGradient>
                <linearGradient id="lidGrad" x1="20" y1="46" x2="140" y2="72" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#6d28d9" />
                  <stop offset="1" stopColor="#3b0764" />
                </linearGradient>
                <linearGradient id="ribbonGrad" x1="70" y1="18" x2="95" y2="142" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#f0abfc" />
                  <stop offset="1" stopColor="#a855f7" />
                </linearGradient>
              </defs>
            </svg>
          </button>
        </div>

        {/* Headline */}
        <h1 className="bg-gradient-to-b from-white via-purple-100 to-purple-300 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl">
          OYEEEE {sisterName}! 😂
        </h1>

        {/* Subtext */}
        <p className="mt-4 max-w-xs text-base leading-relaxed text-purple-200/80">
          Aaj teri aur meri baat hogi... lekin iss baar jawab dena padega!
        </p>

        {/* CTA Button (0ms instant start) */}
        <button
          type="button"
          onClick={onStart}
          className="mt-8 w-full max-w-xs rounded-2xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-purple-600 px-6 py-4 text-base font-extrabold tracking-wide text-white shadow-[0_10px_35px_rgba(168,85,247,0.45)] transition-transform duration-150 hover:brightness-110 active:scale-[0.98]"
        >
          OPEN THE BATTLE 💀
        </button>

        <p className="mt-4 text-xs text-purple-300/50">
          14 rounds • Zero mercy • Rigged scoreboard guaranteed
        </p>
      </div>
    </main>
  );
}
