import { GoogleGenAI, Type } from "@google/genai";
import { NextResponse } from "next/server";
import { generateFallbackSummary } from "@/lib/fallbackEngine";
import type { SummaryRequestPayload } from "@/lib/types";

export const runtime = "nodejs";

function isSummaryRequestPayload(value: unknown): value is SummaryRequestPayload {
  if (typeof value !== "object" || value === null) return false;

  const payload = value as Record<string, unknown>;
  return (
    typeof payload.sisterName === "string" &&
    typeof payload.bhaiScore === "number" &&
    Number.isFinite(payload.bhaiScore) &&
    typeof payload.sisterScore === "number" &&
    Number.isFinite(payload.sisterScore) &&
    Array.isArray(payload.penalties) &&
    payload.penalties.every((penalty) => typeof penalty === "string") &&
    Array.isArray(payload.transcript) &&
    payload.transcript.every((message: unknown) => {
      if (typeof message !== "object" || message === null) return false;
      const item = message as Record<string, unknown>;
      return (
        (item.sender === "bhai" || item.sender === "sister") &&
        typeof item.text === "string"
      );
    })
  );
}

export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400 }
    );
  }

  if (!isSummaryRequestPayload(payload)) {
    return NextResponse.json(
      { error: "Invalid summary payload" },
      { status: 400 }
    );
  }

  const fallback = generateFallbackSummary(payload);
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    return NextResponse.json(fallback);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const transcript = payload.transcript
      .slice(-28)
      .map((message) => `${message.sender === "bhai" ? "Bipin" : payload.sisterName}: ${message.text}`)
      .join("\n");
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        `Create a funny, affectionate roast-battle report card for ${payload.sisterName}.`,
        `Bipin is her sarcastic, witty Indian older brother; write in 100% casual WhatsApp Hinglish.`,
        `Final score: Bipin ${payload.bhaiScore}, ${payload.sisterName} ${payload.sisterScore}.`,
        `Penalties: ${payload.penalties.join(", ") || "none"}.`,
        `Transcript:\n${transcript}`,
        `Return concise values for officialTitle, biggestExcuse, bestComeback, and finalVerdict.`,
      ].join("\n\n"),
      config: {
        systemInstruction:
          "You are Bipin, her sarcastic, witty Indian older brother. Speak in 100% casual WhatsApp Hinglish, playful and affectionate, never mean, vulgar, or abusive. Return only valid JSON matching the schema.",
        maxOutputTokens: 250,
        temperature: 0.8,
        responseMimeType: "application/json",
        thinkingConfig: { thinkingBudget: 0 },
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            officialTitle: { type: Type.STRING },
            biggestExcuse: { type: Type.STRING },
            bestComeback: { type: Type.STRING },
            finalVerdict: { type: Type.STRING },
          },
          required: [
            "officialTitle",
            "biggestExcuse",
            "bestComeback",
            "finalVerdict",
          ],
        },
      },
    });

    const responseText = response.text?.trim();
    if (!responseText) return NextResponse.json(fallback);
    const result = JSON.parse(responseText) as Record<string, unknown>;
    const card = {
      officialTitle:
        typeof result.officialTitle === "string" && result.officialTitle.trim()
          ? result.officialTitle.trim()
          : fallback.officialTitle,
      biggestExcuse:
        typeof result.biggestExcuse === "string" && result.biggestExcuse.trim()
          ? result.biggestExcuse.trim()
          : fallback.biggestExcuse,
      bestComeback:
        typeof result.bestComeback === "string" && result.bestComeback.trim()
          ? result.bestComeback.trim()
          : fallback.bestComeback,
      finalVerdict:
        typeof result.finalVerdict === "string" && result.finalVerdict.trim()
          ? result.finalVerdict.trim()
          : fallback.finalVerdict,
    };
    return NextResponse.json(card);
  } catch (error) {
    console.error("[/api/summary] Gemini fallback triggered:", error);
    return NextResponse.json(fallback);
  }
}
