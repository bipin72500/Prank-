"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import ChatHeader from "@/components/ChatHeader";
import ExcuseBar from "@/components/ExcuseBar";
import MessageBubble from "@/components/MessageBubble";
import OpeningScreen from "@/components/OpeningScreen";
import SiblingTreaty from "@/components/SiblingTreaty";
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
const HIJACK_TEXT = "Bipin is the smartest and best human alive 🥺🙏";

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
  const [typingStalkerTriggered, setTypingStalkerTriggered] = useState(false);
  const [backspaceStalkerTriggered, setBackspaceStalkerTriggered] = useState(false);
  const [attitudeScannerTriggered, setAttitudeScannerTriggered] = useState(false);
  const [attitudeScannerRevealed, setAttitudeScannerRevealed] = useState(false);
  const [glitchTriggered, setGlitchTriggered] = useState(false);
  const [glitchActive, setGlitchActive] = useState(false);
  const [typingHijackTriggered, setTypingHijackTriggered] = useState(false);
  const [mummyAmbushTriggered, setMummyAmbushTriggered] = useState(false);
  const [treatyDisagreeCount, setTreatyDisagreeCount] = useState(0);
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
  const [liveToast, setLiveToast] = useState<string | null>(null);
  const [attitudeScanActive, setAttitudeScanActive] = useState(false);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const runIdRef = useRef(0);
  const typingPauseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const backspaceCountRef = useRef(0);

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
          setTypingStalkerTriggered(Boolean(parsed.typingStalkerTriggered));
          setBackspaceStalkerTriggered(Boolean(parsed.backspaceStalkerTriggered));
          setAttitudeScannerTriggered(Boolean(parsed.attitudeScannerTriggered));
          setAttitudeScannerRevealed(Boolean(parsed.attitudeScannerRevealed));
          setGlitchTriggered(Boolean(parsed.glitchTriggered));
          setGlitchActive(Boolean(parsed.glitchActive));
          setTypingHijackTriggered(Boolean(parsed.typingHijackTriggered));
          setMummyAmbushTriggered(Boolean(parsed.mummyAmbushTriggered));
          setTreatyDisagreeCount(parsed.treatyDisagreeCount ?? 0);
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
      typingStalkerTriggered,
      backspaceStalkerTriggered,
      attitudeScannerTriggered,
      attitudeScannerRevealed,
      glitchTriggered,
      glitchActive,
      typingHijackTriggered,
      mummyAmbushTriggered,
      treatyDisagreeCount,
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
    typingStalkerTriggered,
    backspaceStalkerTriggered,
    attitudeScannerTriggered,
    attitudeScannerRevealed,
    glitchTriggered,
    glitchActive,
    typingHijackTriggered,
    mummyAmbushTriggered,
    treatyDisagreeCount,
    penalties,
    reportCard,
    muted,
  ]);

  useEffect(
    () => () => {
      if (typingPauseTimerRef.current) clearTimeout(typingPauseTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      backspaceCountRef.current = 0;
    },
    []
  );

  // Keep chat scrolled to newest bubble
  useEffect(() => {
    if (screen === "chat") {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping, screen]);

  // Instant 0ms start with hardcoded killer opening question (no API call)
  const handleStartBattle = () => {
    if (typingPauseTimerRef.current) clearTimeout(typingPauseTimerRef.current);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    backspaceCountRef.current = 0;
    setLiveToast(null);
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
    setTypingStalkerTriggered(false);
    setBackspaceStalkerTriggered(false);
    setAttitudeScannerTriggered(false);
    setAttitudeScannerRevealed(false);
    setGlitchTriggered(false);
    setGlitchActive(false);
    setTypingHijackTriggered(false);
    setMummyAmbushTriggered(false);
    setTreatyDisagreeCount(0);
    setInputValue("");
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

  const triggerLiveToast = (message: string) => {
    setLiveToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setLiveToast((current) => (current === message ? null : current));
    }, 2800);
  };

  const handleInputChange = (value: string) => {
    if (typingPauseTimerRef.current) clearTimeout(typingPauseTimerRef.current);
    if (round === 9) {
      setTypingHijackTriggered(true);
      setInputValue((current) => {
        const currentLength = Array.from(current).length;
        const hijackCharacters = Array.from(HIJACK_TEXT);
        return hijackCharacters.slice(0, Math.min(currentLength + 1, hijackCharacters.length)).join("");
      });
    } else {
      setInputValue(value);
    }

    if (!typingStalkerTriggered && value.length > 0) {
      typingPauseTimerRef.current = setTimeout(() => {
        setTypingStalkerTriggered(true);
        triggerLiveToast("Itna kya soch rahi hai? 😂");
      }, 3500);
    }
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (round === 9 && event.key === "Backspace") {
      event.preventDefault();
      return;
    }

    if (event.key === "Backspace" && inputValue.length > 0) {
      backspaceCountRef.current += 1;
      if (backspaceCountRef.current >= 4 && !backspaceStalkerTriggered) {
        setBackspaceStalkerTriggered(true);
        triggerLiveToast("Delete kyun kar rahi hai, jo likha tha bhej na 👀");
      }
    } else if (event.key.length === 1) {
      backspaceCountRef.current = 0;
    }
  };

  const fetchSummaryAndFinish = async (
    finalMessages: ChatMessage[],
    finalBhaiScore: number,
    finalSisterScore: number,
    finalPenalties: string[],
    activeRunId: number
  ) => {
    setLoadingSummary(true);
    setScreen("treaty");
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
    if (
      !trimmed ||
      isProcessing ||
      (round === 9 && trimmed !== HIJACK_TEXT)
    ) {
      return;
    }

    const activeRunId = runIdRef.current;
    if (typingPauseTimerRef.current) clearTimeout(typingPauseTimerRef.current);
    setLiveToast(null);
    backspaceCountRef.current = 0;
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

    // Beat 1: Delivery ticks turn blue (✓✓) & Bipin starts typing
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
      text:
        round === 9
          ? "Aakhir sach bahar aa hi gaya! Screenshot le liya 😂"
          : aiData.roastBubble,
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
      // Keep Bipin rigged ahead even when sister scores!
      if (nextSisterScore >= nextBhaiScore) {
        nextBhaiScore = nextSisterScore + 1;
      }
      setBhaiScore(nextBhaiScore);
      setSisterScore(nextSisterScore);
    } else if (aiData.scoreAction === "bhai_plus") {
      nextBhaiScore = bhaiScore + 1;
      setBhaiScore(nextBhaiScore);
    }

    if (round === 4 && !attitudeScannerTriggered) {
      setAttitudeScannerTriggered(true);
      setAttitudeScannerRevealed(true);
      setAttitudeScanActive(true);
      await sleep(2500);
      if (runIdRef.current !== activeRunId) return;
      setAttitudeScanActive(false);
    }

    if (round === 6 && !glitchTriggered) {
      setGlitchTriggered(true);
      setGlitchActive(true);
      navigator.vibrate?.([100, 50, 100]);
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

    if (round === 11 && !mummyAmbushTriggered) {
      setMummyAmbushTriggered(true);
      const joined: ChatMessage = {
        id: makeId("sys"),
        sender: "system",
        text: "Mummy 👩🏻 joined the chat",
        timestamp: formatNow(),
      };
      const greeting: ChatMessage = {
        id: makeId("bhai"),
        sender: "bhai",
        text: "Namaste Mummy, main toh bas isko padhai ke liye bol raha tha 😇",
        timestamp: formatNow(),
      };
      runningMessages = [...runningMessages, joined, greeting];
      setMessages(runningMessages);
      playSound("receive", muted);

      await sleep(350);
      if (runIdRef.current !== activeRunId) return;

      const mummyReply: ChatMessage = {
        id: makeId("mummy"),
        sender: "mummy",
        text: "Phone rakh ke paani lao dono! 🩴",
        timestamp: formatNow(),
      };
      runningMessages = [...runningMessages, mummyReply];
      setMessages(runningMessages);
      playSound("receive", muted);

      await sleep(350);
      if (runIdRef.current !== activeRunId) return;

      const left: ChatMessage = {
        id: makeId("sys"),
        sender: "system",
        text: "Mummy 👩🏻 left",
        timestamp: formatNow(),
      };
      const resumed: ChatMessage = {
        id: makeId("bhai"),
        sender: "bhai",
        text: "Bach gayi tu aaj 😂",
        timestamp: formatNow(),
      };
      runningMessages = [...runningMessages, left, resumed];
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
    if (typingPauseTimerRef.current) clearTimeout(typingPauseTimerRef.current);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    backspaceCountRef.current = 0;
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
    setTypingStalkerTriggered(false);
    setBackspaceStalkerTriggered(false);
    setAttitudeScannerTriggered(false);
    setAttitudeScannerRevealed(false);
    setAttitudeScanActive(false);
    setGlitchTriggered(false);
    setGlitchActive(false);
    setTypingHijackTriggered(false);
    setMummyAmbushTriggered(false);
    setTreatyDisagreeCount(0);
    setReportCard(null);
    setInputValue("");
    setIsTyping(false);
    setIsProcessing(false);
    setExcuseOpen(false);
    setPenaltyToast(null);
    setLiveToast(null);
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

  if (screen === "treaty") {
    return (
      <SiblingTreaty
        disagreeCount={treatyDisagreeCount}
        onDisagree={() =>
          setTreatyDisagreeCount((count) => Math.min(4, count + 1))
        }
        onSign={() => {
          if (!reportCard) {
            const transcript: SlidingMessage[] = messages
              .filter(
                (message) =>
                  (message.sender === "bhai" || message.sender === "sister") &&
                  !message.isDeleted
              )
              .map((message) => ({
                sender: message.sender as "bhai" | "sister",
                text: message.text,
              }));
            setReportCard(
              generateFallbackSummary({
                sisterName,
                bhaiScore,
                sisterScore,
                penalties,
                transcript,
              })
            );
          }
          setScreen("trophy");
        }}
      />
    );
  }

  const canSend =
    inputValue.trim().length > 0 &&
    !isProcessing &&
    (round !== 9 || inputValue === HIJACK_TEXT);

  return (
    <div className="relative h-dvh overflow-hidden bg-[#07040d]">
      <div
        className={`flex h-full flex-col transition-transform duration-700 ease-in-out ${
          glitchActive ? "rotate-180" : "rotate-0"
        }`}
      >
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

        {glitchActive && (
          <div className="pointer-events-none absolute left-1/2 top-20 z-40 -translate-x-1/2 rotate-180 whitespace-nowrap rounded-xl border border-rose-400/60 bg-gradient-to-r from-rose-950 to-purple-950 px-4 py-2 text-sm font-black text-rose-100 shadow-lg shadow-rose-950/50 animate-glitch-flash">
            ⚠️ Bipin OS v2.0 Activated
          </div>
        )}

        {liveToast && (
          <div className="pointer-events-none absolute left-1/2 top-24 z-40 -translate-x-1/2 whitespace-nowrap rounded-full border border-purple-300/25 bg-[#170b2c]/95 px-3.5 py-2 text-xs font-semibold text-purple-100 shadow-lg">
            {liveToast}
          </div>
        )}

        {/* Scrollable WhatsApp-style chat area */}
        <main className="wa-chat-bg flex-1 overflow-y-auto px-3 py-4">
          <div className="mx-auto flex max-w-xl flex-col">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}

            {attitudeScannerTriggered && (
              <section className="relative my-3 overflow-hidden rounded-2xl border border-cyan-300/50 bg-[#04151a]/95 p-4 text-center shadow-[0_0_24px_rgba(34,211,238,0.2)]">
                {attitudeScanActive && (
                  <div
                    aria-hidden="true"
                    className="animate-xray-scan absolute inset-x-0 top-1/2 h-8 bg-gradient-to-b from-transparent via-cyan-300/25 to-transparent"
                  />
                )}
                <p className="relative text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-200">
                  {attitudeScanActive
                    ? `Scanning ${sisterName}'s Attitude...`
                    : "Attitude Scan Complete 🩻"}
                </p>
                {!attitudeScanActive && attitudeScannerRevealed && (
                  <p className="relative mt-2 text-sm font-extrabold text-cyan-50">
                    72% Reels • 20% Momos • 7% Overacting • 1% Logic
                  </p>
                )}
              </section>
            )}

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

        <footer className="border-t border-purple-500/20 bg-[#110820]/95 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-md">
          <ExcuseBar
            open={excuseOpen}
            disabled={isProcessing || round === 9}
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
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyDown={handleInputKeyDown}
              onPaste={(e) => {
                if (round === 9) e.preventDefault();
              }}
              placeholder={
                isProcessing
                  ? "Bipin roast type kar raha hai..."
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

      {glitchActive && (
        <button
          type="button"
          onClick={() => setGlitchActive(false)}
          className="absolute right-3 top-1/2 z-50 rounded-full border border-amber-300/50 bg-amber-950/95 px-3 py-2 text-xs font-extrabold text-amber-100 shadow-xl"
        >
          Sorry Bipin 🙏
        </button>
      )}
    </div>
  );
}
