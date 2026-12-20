"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import ChatHeader from "@/components/ChatHeader";
import ExcuseBar from "@/components/ExcuseBar";
import MessageBubble from "@/components/MessageBubble";
import OpeningScreen from "@/components/OpeningScreen";
import TrophyScreen from "@/components/TrophyScreen";
import {
  DELETED_GAG_ROUND,
  pickInsideJokeHint,
  pickNextUnusedTopic,
  pickRandomOpener,
  sanitizeSisterName,
  TOTAL_ROUNDS,
} from "@/config/boniLore";
import {
  generateFallbackRoast,
  generateFallbackSummary,
} from "@/lib/fallbackEngine";
import { playSound } from "@/lib/sound";
import type {
  ChatMessage,
  PersistedBattleState,
  RoastApiResponse,
  RoastReportCard,
  ScreenMode,
  SlidingMessage,
} from "@/lib/types";

const STORAGE_VERSION = 1;

function formatNow(): string {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function RoastBattleApp() {
  const searchParams = useSearchParams();
  const sisterName = useMemo(
    () => sanitizeSisterName(searchParams.get("name")),
    [searchParams]
  );
  const storageKey = `boni_vs_bhai_battle_v${STORAGE_VERSION}_${sisterName}`;

  const [hydrated, setHydrated] = useState(false);
  const [screen, setScreen] = useState<ScreenMode>("opening");
  const [round, setRound] = useState(1);
  const [bhaiScore, setBhaiScore] = useState(1);
  const [sisterScore, setSisterScore] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [usedTopicIds, setUsedTopicIds] = useState<string[]>([]);
  const [suggestedReplies, setSuggestedReplies] = useState<[string, string]>([
    "Main toh innocent hoon 😇",
    "Chup kar, apna kaam dekh 🙄",
  ]);
  const [deletedGagTriggered, setDeletedGagTriggered] = useState(false);
  const [penalties, setPenalties] = useState<string[]>([]);
  const [reportCard, setReportCard] = useState<RoastReportCard | null>(null);
  const [muted, setMuted] = useState(false);

  // Ephemeral UI states
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [excuseOpen, setExcuseOpen] = useState(false);
  const [penaltyToast, setPenaltyToast] = useState<string | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const runIdRef = useRef(0);

  // Hydrate saved battle progress from localStorage
  useEffect(() => {
    try {
      const savedRaw = window.localStorage.getItem(storageKey);
      if (savedRaw) {
        const parsed = JSON.parse(savedRaw) as PersistedBattleState;
        if (parsed && parsed.version === STORAGE_VERSION) {
          setScreen(parsed.screen || "opening");
          setRound(parsed.round || 1);
          setBhaiScore(typeof parsed.bhaiScore === "number" ? parsed.bhaiScore : 1);
          setSisterScore(typeof parsed.sisterScore === "number" ? parsed.sisterScore : 0);
          setMessages(Array.isArray(parsed.messages) ? parsed.messages : []);
          setUsedTopicIds(Array.isArray(parsed.usedTopicIds) ? parsed.usedTopicIds : []);
          if (
            Array.isArray(parsed.suggestedReplies) &&
            parsed.suggestedReplies.length === 2
          ) {
            setSuggestedReplies(parsed.suggestedReplies);
          }
          setDeletedGagTriggered(Boolean(parsed.deletedGagTriggered));
          setPenalties(Array.isArray(parsed.penalties) ? parsed.penalties : []);
          setReportCard(parsed.reportCard ?? null);
          setMuted(Boolean(parsed.muted));
        }
      }
    } catch {
      // Ignore corrupt storage gracefully
    } finally {
      setHydrated(true);
    }
  }, [storageKey]);

  // Auto-save battle progress to localStorage
  useEffect(() => {
    if (!hydrated) return;
    const stateToSave: PersistedBattleState = {
      version: STORAGE_VERSION,
      sisterName,
      screen,
      round,
      bhaiScore,
      sisterScore,
      messages,
      usedTopicIds,
      suggestedReplies,
      deletedGagTriggered,
      penalties,
      reportCard,
      muted,
    };
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(stateToSave));
    } catch {
      // Storage quota full or private mode
    }
  }, [
    hydrated,
    storageKey,
    sisterName,
    screen,
    round,
    bhaiScore,
    sisterScore,
    messages,
    usedTopicIds,
    suggestedReplies,
    deletedGagTriggered,
    penalties,
    reportCard,
    muted,
  ]);

  // Keep chat scrolled to newest bubble
  useEffect(() => {
    if (screen === "chat") {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping, screen]);

  // Instant 0ms start with hardcoded killer opening question (no API call)
  const handleStartBattle = () => {
    const opener = pickRandomOpener(sisterName);
    const introNotice: ChatMessage = {
      id: makeId("sys"),
      sender: "system",
      text: `🔒 End-to-end roasted • Round 1 of ${TOTAL_ROUNDS}`,
      timestamp: formatNow(),
    };
    const firstMsg: ChatMessage = {
      id: makeId("bhai"),
      sender: "bhai",
      text: opener.text,
      timestamp: formatNow(),
    };

    setMessages([introNotice, firstMsg]);
    setUsedTopicIds([opener.topicId]);
    setSuggestedReplies(opener.suggestedReplies);
    setRound(1);
    setBhaiScore(1);
    setSisterScore(0);
    setPenalties([]);
    setDeletedGagTriggered(false);
    setReportCard(null);
    setScreen("chat");
    playSound("receive", muted);
  };

  const triggerPenaltyToast = (reason: string) => {
    setPenaltyToast(reason);
    playSound("penalty", muted);
    setTimeout(() => {
      setPenaltyToast((prev) => (prev === reason ? null : prev));
    }, 2800);
  };

  const fetchSummaryAndFinish = async (
    finalMessages: ChatMessage[],
    finalBhaiScore: number,
    finalSisterScore: number,
    finalPenalties: string[],
    activeRunId: number
  ) => {
    setLoadingSummary(true);
    setScreen("trophy");
    playSound("trophy", muted);

    const transcript: SlidingMessage[] = finalMessages
      .filter((m) => (m.sender === "bhai" || m.sender === "sister") && !m.isDeleted)
      .map((m) => ({
        sender: m.sender as "bhai" | "sister",
        text: m.text,
      }));

    const payload = {
      sisterName,
      bhaiScore: finalBhaiScore,
      sisterScore: finalSisterScore,
      penalties: finalPenalties,
      transcript,
    };

    try {
      const res = await fetch("/api/summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Summary HTTP error");
      const card = (await res.json()) as RoastReportCard;
      if (runIdRef.current !== activeRunId) return;
      setReportCard(card);
    } catch {
      if (runIdRef.current !== activeRunId) return;
      setReportCard(generateFallbackSummary(payload));
    } finally {
      if (runIdRef.current === activeRunId) {
        setLoadingSummary(false);
      }
    }
  };

  const sendReply = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isProcessing) return;

    const activeRunId = runIdRef.current;
    setIsProcessing(true);
    setExcuseOpen(false);
    setInputValue("");

    const userMsgId = makeId("sister");
    const userMsg: ChatMessage = {
      id: userMsgId,
      sender: "sister",
      text: trimmed,
      timestamp: formatNow(),
      status: "delivered",
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    playSound("send", muted);

    // Prepare next unused topic (non-repeating across 14 rounds)
    const isFinalRound = round >= TOTAL_ROUNDS;
    const nextTopic = isFinalRound
      ? null
      : pickNextUnusedTopic(round + 1, usedTopicIds);
    const insideJokeHint = pickInsideJokeHint(round);

    // Sliding window of last 10 chat messages only
    const slidingWindow: SlidingMessage[] = updatedMessages
      .filter((m) => (m.sender === "bhai" || m.sender === "sister") && !m.isDeleted)
      .slice(-10)
      .map((m) => ({
        sender: m.sender as "bhai" | "sister",
        text: m.text,
      }));

    const apiPayload = {
      sisterName,
      userMessage: trimmed,
      round,
      totalRounds: TOTAL_ROUNDS,
      history: slidingWindow,
      nextTopic: nextTopic
        ? {
            id: nextTopic.id,
            category: nextTopic.category,
            promptAngle: nextTopic.promptAngle,
            sampleHook: nextTopic.sampleHook,
            defaultExcuses: nextTopic.defaultExcuses,
          }
        : null,
      insideJokeHint,
    };

    // Start API request immediately while running realistic blue-tick & typing choreography
    const apiPromise: Promise<RoastApiResponse> = fetch("/api/roast", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(apiPayload),
    })
      .then((r) => {
        if (!r.ok) throw new Error("API error");
        return r.json() as Promise<RoastApiResponse>;
      })
      .catch(() => generateFallbackRoast(apiPayload));

    // Beat 1: Delivery ticks turn blue (✓✓) & Bhai starts typing
    await sleep(320);
    if (runIdRef.current !== activeRunId) return;

    setMessages((prev) =>
      prev.map((m) => (m.id === userMsgId ? { ...m, status: "read" } : m))
    );
    setIsTyping(true);

    // Wait for API + minimum natural typing feel
    const [aiData] = await Promise.all([apiPromise, sleep(520)]);
    if (runIdRef.current !== activeRunId) return;

    // Beat 2: Drop emoji reaction onto sister's message bubble
    setMessages((prev) =>
      prev.map((m) =>
        m.id === userMsgId ? { ...m, reactionEmoji: aiData.reactionEmoji } : m
      )
    );
    playSound("reaction", muted);

    await sleep(260);
    if (runIdRef.current !== activeRunId) return;

    // Beat 3: Send punchy 1-2 line roast reaction bubble
    const roastMsg: ChatMessage = {
      id: makeId("bhai"),
      sender: "bhai",
      text: aiData.roastBubble,
      timestamp: formatNow(),
    };
    let runningMessages = [...updatedMessages.map((m) =>
      m.id === userMsgId
        ? { ...m, status: "read" as const, reactionEmoji: aiData.reactionEmoji }
        : m
    ), roastMsg];
    setMessages(runningMessages);
    playSound("receive", muted);

    // Apply rigged scoreboard action
    let nextBhaiScore = bhaiScore;
    let nextSisterScore = sisterScore;
    let nextPenalties = penalties;

    if (aiData.scoreAction === "penalty") {
      const reason = aiData.penaltyReason || "Overacting penalty -1";
      nextBhaiScore = bhaiScore + 1;
      nextSisterScore = Math.max(-5, sisterScore - 1);
      nextPenalties = [...penalties, reason];
      setBhaiScore(nextBhaiScore);
      setSisterScore(nextSisterScore);
      setPenalties(nextPenalties);
      triggerPenaltyToast(reason);
    } else if (aiData.scoreAction === "sister_plus") {
      nextSisterScore = sisterScore + 1;
      // Keep Bhai rigged ahead even when sister scores!
      if (nextSisterScore >= nextBhaiScore) {
        nextBhaiScore = nextSisterScore + 1;
      }
      setBhaiScore(nextBhaiScore);
      setSisterScore(nextSisterScore);
    } else if (aiData.scoreAction === "bhai_plus") {
      nextBhaiScore = bhaiScore + 1;
      setBhaiScore(nextBhaiScore);
    }

    // One-time fake "Deleted Message" gag around Round 7
    if (round === DELETED_GAG_ROUND && !deletedGagTriggered) {
      setDeletedGagTriggered(true);
      await sleep(750);
      if (runIdRef.current !== activeRunId) return;

      const baitId = makeId("bhai-del");
      const baitMsg: ChatMessage = {
        id: baitId,
        sender: "bhai",
        text: `Waise ${sisterName}, mummy ko wo raat 2 baje wala scene bata doon kya... 👀`,
        timestamp: formatNow(),
      };
      runningMessages = [...runningMessages, baitMsg];
      setMessages(runningMessages);
      playSound("receive", muted);

      // Briefly visible, then flips to "🚫 This message was deleted"
      await sleep(1350);
      if (runIdRef.current !== activeRunId) return;

      runningMessages = runningMessages.map((m) =>
        m.id === baitId ? { ...m, isDeleted: true } : m
      );
      setMessages(runningMessages);
      playSound("delete", muted);

      await sleep(680);
      if (runIdRef.current !== activeRunId) return;

      const followUpGag: ChatMessage = {
        id: makeId("bhai"),
        sender: "bhai",
        text: "Chhod, mummy ko bol diya toh rone lagegi 😂",
        timestamp: formatNow(),
      };
      runningMessages = [...runningMessages, followUpGag];
      setMessages(runningMessages);
      playSound("receive", muted);
    }

    // Beat 4: Pause 800ms, then send next conversational hook
    await sleep(800);
    if (runIdRef.current !== activeRunId) return;

    const hookMsg: ChatMessage = {
      id: makeId("bhai"),
      sender: "bhai",
      text: aiData.nextQuestionBubble,
      timestamp: formatNow(),
    };
    runningMessages = [...runningMessages, hookMsg];
    setMessages(runningMessages);
    playSound("receive", muted);

    setIsTyping(false);
    setSuggestedReplies(aiData.suggestedReplies);
    if (nextTopic) {
      setUsedTopicIds((prev) =>
        prev.includes(nextTopic.id) ? prev : [...prev, nextTopic.id]
      );
    }

    // Check if 14 rounds completed -> call /api/summary and show Trophy Screen
    if (isFinalRound) {
      await sleep(1250);
      if (runIdRef.current !== activeRunId) return;
      setIsProcessing(false);
      await fetchSummaryAndFinish(
        runningMessages,
        nextBhaiScore,
        nextSisterScore,
        nextPenalties,
        activeRunId
      );
      return;
    }

    setRound((r) => r + 1);
    setIsProcessing(false);
    setTimeout(() => inputRef.current?.focus(), 60);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendReply(inputValue);
  };

  const handlePlayAgain = () => {
    runIdRef.current += 1;
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // Ignore storage errors
    }
    setScreen("opening");
    setRound(1);
    setBhaiScore(1);
    setSisterScore(0);
    setMessages([]);
    setUsedTopicIds([]);
    setPenalties([]);
    setDeletedGagTriggered(false);
    setReportCard(null);
    setInputValue("");
    setIsTyping(false);
    setIsProcessing(false);
    setExcuseOpen(false);
    setPenaltyToast(null);
    setLoadingSummary(false);
  };

  if (!hydrated) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#07040d]">
        <span className="text-3xl animate-pulse">💀</span>
      </main>
    );
  }

  if (screen === "opening") {
    return (
      <OpeningScreen sisterName={sisterName} onStart={handleStartBattle} />
    );
  }

  if (screen === "trophy") {
    return (
      <TrophyScreen
        sisterName={sisterName}
        bhaiScore={bhaiScore}
        sisterScore={sisterScore}
        reportCard={reportCard}
        loadingSummary={loadingSummary}
        onPlayAgain={handlePlayAgain}
      />
    );
  }

  const canSend = inputValue.trim().length > 0 && !isProcessing;

  return (
    <div className="flex h-dvh flex-col bg-[#07040d]">
      <ChatHeader
        sisterName={sisterName}
        isTyping={isTyping}
        round={round}
        bhaiScore={bhaiScore}
        sisterScore={sisterScore}
        muted={muted}
        penaltyToast={penaltyToast}
        onToggleMute={() => setMuted((m) => !m)}
      />

      {/* Scrollable WhatsApp-style chat area */}
      <main className="wa-chat-bg flex-1 overflow-y-auto px-3 py-4">
        <div className="mx-auto flex max-w-xl flex-col">
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}

          {/* Live typing indicator bubble */}
          {isTyping && (
            <div className="mb-2 flex justify-start animate-bubble-in">
              <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-purple-500/20 bg-[#1b1130] px-4 py-3 shadow-md">
                <span className="h-2 w-2 rounded-full bg-purple-300 animate-typing-dot" />
                <span
                  className="h-2 w-2 rounded-full bg-fuchsia-300 animate-typing-dot"
                  style={{ animationDelay: "0.16s" }}
                />
                <span
                  className="h-2 w-2 rounded-full bg-purple-200 animate-typing-dot"
                  style={{ animationDelay: "0.32s" }}
                />
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>
      </main>

      {/* Bottom composer + toggleable Excuse bar */}
      <footer className="border-t border-purple-500/20 bg-[#110820]/95 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-md">
        <ExcuseBar
          open={excuseOpen}
          disabled={isProcessing}
          suggestions={suggestedReplies}
          onToggle={() => setExcuseOpen((o) => !o)}
          onSelectSuggestion={(text) => void sendReply(text)}
        />

        <form
          onSubmit={handleFormSubmit}
          className="mx-auto flex max-w-xl items-center gap-2 px-3 pt-1"
        >
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            disabled={isProcessing}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={
              isProcessing
                ? "Bhai roast type kar raha hai..."
                : `Jawab de ${sisterName}... (no skipping!)`
            }
            maxLength={240}
            autoComplete="off"
            className="flex-1 rounded-full border border-purple-500/30 bg-[#1a0f30] px-4 py-3 text-sm text-white placeholder:text-purple-300/45 focus:border-fuchsia-400/70 focus:outline-none disabled:opacity-55"
          />

          <button
            type="submit"
            disabled={!canSend}
            aria-label="Send reply"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-fuchsia-600 text-lg text-white shadow-md shadow-purple-700/30 transition hover:brightness-110 active:scale-95 disabled:opacity-35 disabled:grayscale"
          >
            ➤
          </button>
        </form>
      </footer>
    </div>
  );
}
