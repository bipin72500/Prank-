"use client";

interface ExcuseBarProps {
  open: boolean;
  disabled: boolean;
  suggestions: [string, string];
  onToggle: () => void;
  onSelectSuggestion: (text: string) => void;
}

export default function ExcuseBar({
  open,
  disabled,
  suggestions,
  onToggle,
  onSelectSuggestion,
}: ExcuseBarProps) {
  return (
    <div className="mx-auto w-full max-w-xl px-3 pb-1.5">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onToggle}
          disabled={disabled}
          className="inline-flex items-center gap-1.5 rounded-full border border-purple-500/30 bg-purple-950/70 px-3 py-1 text-xs font-semibold text-purple-200 transition hover:bg-purple-900/80 disabled:opacity-45"
        >
          <span>Excuse chahiye? 💡</span>
          <span className="text-[10px] text-purple-300/75">
            {open ? "▲" : "▼"}
          </span>
        </button>

        {open && (
          <span className="text-[10px] text-purple-300/55">
            Tap to send instantly
          </span>
        )}
      </div>

      {open && (
        <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2 animate-bubble-in">
          {suggestions.map((chip, idx) => (
            <button
              key={`${idx}-${chip}`}
              type="button"
              disabled={disabled}
              onClick={() => onSelectSuggestion(chip)}
              className="truncate rounded-xl border border-fuchsia-500/30 bg-[#1a0f30]/95 px-3 py-2 text-left text-xs font-medium text-purple-100 transition hover:border-fuchsia-400/60 hover:bg-purple-900/70 active:scale-[0.98] disabled:opacity-45"
            >
              “{chip}”
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
