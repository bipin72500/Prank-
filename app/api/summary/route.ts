import { NextResponse } from "next/server";
import { generateFallbackSummary } from "@/lib/fallbackEngine";
import type { SummaryRequestPayload } from "@/lib/types";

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

  return NextResponse.json(generateFallbackSummary(payload));
}
