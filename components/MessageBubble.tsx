"use client";

import type { ChatMessage } from "@/lib/types";

interface MessageBubbleProps {
  message: ChatMessage;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  if (message.sender === "system") {
    return (
      <div className="my-2 flex justify-center animate-bubble-in">
        <span className="rounded-full border border-purple-500/20 bg-purple-950/70 px-3 py-1 text-[11px] font-medium text-purple-200/80">
          {message.text}
        </span>
      </div>
    );
  }

  const isSister = message.sender === "sister";
  const isMummy = message.sender === "mummy";
  const isRead = message.status === "read";

  return (
    <div
      className={`flex w-full animate-bubble-in ${
        isSister ? "justify-end" : "justify-start"
      } ${message.reactionEmoji ? "mb-3.5" : "mb-1.5"}`}
    >
      <div
        className={`relative max-w-[82%] rounded-2xl px-3.5 py-2 text-[14.5px] leading-snug shadow-md sm:max-w-[75%] ${
          isSister
            ? "rounded-tr-sm bg-gradient-to-br from-purple-700 to-violet-800 text-white"
            : isMummy
              ? "rounded-tl-sm border border-amber-400/40 bg-amber-950/85 text-amber-50 shadow-amber-950/40"
              : "rounded-tl-sm border border-purple-500/20 bg-[#1b1130] text-purple-50"
        }`}
      >
        {/* Message body or deleted-message flip */}
        {message.isDeleted ? (
          <p className="italic text-purple-300/65 text-[13.5px]">
            🚫 This message was deleted
          </p>
        ) : (
          <p className="whitespace-pre-wrap break-words">{message.text}</p>
        )}

        {/* Timestamp & WhatsApp double ticks */}
        <div
          className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
            isSister
              ? "text-purple-200/75"
              : isMummy
                ? "text-amber-200/65"
                : "text-purple-300/55"
          }`}
        >
          <span>{message.timestamp}</span>
          {isSister && (
            <span
              aria-label={isRead ? "Read" : "Delivered"}
              className={`font-bold tracking-tighter transition-colors duration-300 ${
                isRead ? "text-sky-400" : "text-purple-200/50"
              }`}
            >
              ✓✓
            </span>
          )}
        </div>

        {/* Bipin emoji reaction badge */}
        {message.reactionEmoji && (
          <span
            aria-label={`Bipin reacted with ${message.reactionEmoji}`}
            className="animate-reaction-pop absolute -bottom-3 left-2.5 flex h-6 min-w-6 items-center justify-center rounded-full border border-purple-400/35 bg-[#140a24] px-1.5 text-xs shadow-md"
          >
            {message.reactionEmoji}
          </span>
        )}
      </div>
    </div>
  );
}
