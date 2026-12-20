import { GoogleGenAI, Type } from "@google/genai";
import { NextResponse } from "next/server";
import { getPhaseForRound, TOTAL_ROUNDS } from "@/config/boniLore";
import { generateFallbackRoast } from "@/lib/fallbackEngine";
import type {
  BattlePhase,
  RoastApiResponse,
  RoastRequestPayload,
  ScoreAction,
} from "@/lib/types";

export const runtime = "nodejs";

const VALID_SCORE_ACTIONS = new Set<ScoreAction>([
  "bhai_plus",
  "sister_plus",
  "penalty",
  "none",
]);

const VALID_PHASES = new Set<BattlePhase>([
  "warmup",
  "drama_check",
  "savage_finale",
]);

function buildSystemInstruction(sisterName: string): string {
  return [
    `You are Bipin, a sarcastic, witty, affectionate Indian older brother roasting his younger sister ${sisterName} on WhatsApp.`,
    `Speak as her older brother named Bipin, using 100% casual WhatsApp Hinglish.`,
    `Language: 100% casual Indian WhatsApp Hinglish (Roman Hindi + everyday English). Punchy, funny, playful sibling banter — never mean, vulgar, or abusive.`,
    `ADAPTIVE RULE (CRITICAL): NEVER ignore what ${sisterName} actually typed! Directly react to the exact meaning or absurdity of her last message:`,
    `- Keyboard smash / gibberish (e.g. "asdfgh"): mock the smash ("keyboard pe sar maar diya kya?", "brain.exe crash ho gaya").`,
    `- Dry one-word replies ("hmm", "ok", "k", "haan", "idk"): roast her dry texting mercilessly.`,
    `- Emoji-only replies: call her out for hiding behind emojis.`,
    `- Random / off-topic / weird / faltu tangents: play along with the absurdity first, then steer back naturally.`,
    `- Clever comebacks: acknowledge briefly with sarcasm, then counter-roast.`,
    `Tone benchmarks:`,
    `- If she says "Main toh innocent hoon" -> "Haan bilkul, aur main NASA ka chairman hoon. 💀"`,
    `- If she says "Chup kar" -> "Argument khatam, madam ka shutdown mode ON. 😂"`,
    `Format rules:`,
    `- roastBubble: 1-2 short punchy lines (max 22 words) reacting directly to her message.`,
    `- nextQuestionBubble: 1 short conversational hook (max 22 words) smoothly transitioning into the suggested next topic (or a wrap-up line on the final round).`,
    `- suggestedReplies: exactly 2 short cheeky Hinglish reply chips (3-7 words each) that ${sisterName} could send back to nextQuestionBubble.`,
    `- scoreAction: usually "bhai_plus" or "penalty" (rigged in Bipin's favor; only rarely "sister_plus" if her comeback is genuinely hilarious). If "penalty", provide a short funny penaltyReason like "Overacting penalty -1" or "Dry texting fine -1". Otherwise penaltyReason must be null.`,
    `Return ONLY valid JSON matching the schema.`,
  ].join("\n");
}

function validateAndNormalize(
  raw: unknown,
  fallback: RoastApiResponse,
  expectedPhase: BattlePhase
): RoastApiResponse {
  if (!raw || typeof raw !== "object") return fallback;
  const obj = raw as Record<string, unknown>;

  const reactionEmoji =
    typeof obj.reactionEmoji === "string" && obj.reactionEmoji.trim().length > 0
      ? obj.reactionEmoji.trim().slice(0, 6)
      : fallback.reactionEmoji;

  const roastBubble =
    typeof obj.roastBubble === "string" && obj.roastBubble.trim().length > 0
      ? obj.roastBubble.trim()
      : fallback.roastBubble;

  const nextQuestionBubble =
    typeof obj.nextQuestionBubble === "string" &&
    obj.nextQuestionBubble.trim().length > 0
      ? obj.nextQuestionBubble.trim()
      : fallback.nextQuestionBubble;

  const scoreAction: ScoreAction =
    typeof obj.scoreAction === "string" &&
    VALID_SCORE_ACTIONS.has(obj.scoreAction as ScoreAction)
      ? (obj.scoreAction as ScoreAction)
      : fallback.scoreAction;

  const penaltyReason =
    scoreAction === "penalty"
      ? typeof obj.penaltyReason === "string" && obj.penaltyReason.trim().length > 0
        ? obj.penaltyReason.trim().slice(0, 48)
        : fallback.penaltyReason ?? "Overacting penalty -1"
      : null;

  let suggestedReplies: [string, string] = fallback.suggestedReplies;
  if (
    Array.isArray(obj.suggestedReplies) &&
    obj.suggestedReplies.length >= 2 &&
    typeof obj.suggestedReplies[0] === "string" &&
    typeof obj.suggestedReplies[1] === "string" &&
    obj.suggestedReplies[0].trim() &&
    obj.suggestedReplies[1].trim()
  ) {
    suggestedReplies = [
      obj.suggestedReplies[0].trim().slice(0, 56),
      obj.suggestedReplies[1].trim().slice(0, 56),
    ];
  }

  const phase: BattlePhase =
    typeof obj.phase === "string" && VALID_PHASES.has(obj.phase as BattlePhase)
      ? (obj.phase as BattlePhase)
      : expectedPhase;

  return {
    reactionEmoji,
    roastBubble,
    nextQuestionBubble,
    scoreAction,
    penaltyReason,
    suggestedReplies,
    phase,
  };
}

export async function POST(request: Request) {
  let payload: RoastRequestPayload;

  try {
    payload = (await request.json()) as RoastRequestPayload;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400 }
    );
  }

  const sisterName = (payload.sisterName || "BONI").trim().slice(0, 18) || "BONI";
  const round = Math.max(1, Math.min(TOTAL_ROUNDS, Number(payload.round) || 1));
  const phase = getPhaseForRound(round);
  const slidingWindow = Array.isArray(payload.history)
    ? payload.history.slice(-10)
    : [];

  const normalizedPayload: RoastRequestPayload = {
    ...payload,
    sisterName,
    round,
    totalRounds: TOTAL_ROUNDS,
    history: slidingWindow,
  };

  const fallback = generateFallbackRoast(normalizedPayload);
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    return NextResponse.json(fallback);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    const historyText = slidingWindow
      .map((m) => `${m.sender === "bhai" ? "Bipin" : sisterName}: ${m.text}`)
      .join("\n");

    const isFinalRound = round >= TOTAL_ROUNDS;
    const topicDirection = isFinalRound
      ? `This is the FINAL round (${round}/${TOTAL_ROUNDS}). In nextQuestionBubble, announce that all 14 rounds are over and her official Roast Report Card is printing now.`
      : payload.nextTopic
        ? `Next topic (${payload.nextTopic.category}): ${payload.nextTopic.promptAngle}. Example vibe: "${payload.nextTopic.sampleHook}". Feel free to adapt it naturally to what she just said.`
        : `Ask a fresh sarcastic sibling banter question for round ${round + 1}.`;

    const insideJokeLine = payload.insideJokeHint
      ? `Optional inside joke to weave in naturally if it fits: "${payload.insideJokeHint}"`
      : "";

    const userPrompt = [
      `Round: ${round}/${TOTAL_ROUNDS} | Phase: ${phase}`,
      `Recent chat (last ${slidingWindow.length} messages):`,
      historyText || "(Start of battle)",
      ``,
      `${sisterName}'s latest reply: "${payload.userMessage}"`,
      topicDirection,
      insideJokeLine,
    ]
      .filter(Boolean)
      .join("\n");

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: buildSystemInstruction(sisterName),
        maxOutputTokens: 200,
        temperature: 0.9,
        responseMimeType: "application/json",
        thinkingConfig: { thinkingBudget: 0 },
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reactionEmoji: { type: Type.STRING },
            roastBubble: { type: Type.STRING },
            nextQuestionBubble: { type: Type.STRING },
            scoreAction: {
              type: Type.STRING,
              enum: ["bhai_plus", "sister_plus", "penalty", "none"],
            },
            penaltyReason: { type: Type.STRING, nullable: true },
            suggestedReplies: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            phase: {
              type: Type.STRING,
              enum: ["warmup", "drama_check", "savage_finale"],
            },
          },
          required: [
            "reactionEmoji",
            "roastBubble",
            "nextQuestionBubble",
            "scoreAction",
            "penaltyReason",
            "suggestedReplies",
            "phase",
          ],
        },
      },
    });

    const rawText = response.text?.trim();
    if (!rawText) {
      return NextResponse.json(fallback);
    }

    const parsed = JSON.parse(rawText) as unknown;
    const validated = validateAndNormalize(parsed, fallback, phase);
    return NextResponse.json(validated);
  } catch (err) {
    console.error("[/api/roast] Gemini fallback triggered:", err);
    return NextResponse.json(fallback);
  }
}
