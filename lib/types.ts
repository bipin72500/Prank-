export type BattlePhase = "warmup" | "drama_check" | "savage_finale";

export type ScreenMode = "opening" | "chat" | "treaty" | "trophy";

export type MessageSender = "bhai" | "sister" | "system" | "mummy";

export type DeliveryStatus = "sent" | "delivered" | "read";

export type ScoreAction = "bhai_plus" | "sister_plus" | "penalty" | "none";

export interface ChatMessage {
  id: string;
  sender: MessageSender;
  text: string;
  timestamp: string;
  status?: DeliveryStatus;
  reactionEmoji?: string;
  isDeleted?: boolean;
}

export interface SlidingMessage {
  sender: "bhai" | "sister";
  text: string;
}

export interface RoastRequestPayload {
  sisterName: string;
  userMessage: string;
  round: number;
  totalRounds: number;
  history: SlidingMessage[];
  nextTopic: {
    id: string;
    category: string;
    promptAngle: string;
    sampleHook: string;
    defaultExcuses?: [string, string];
  } | null;
  insideJokeHint: string | null;
}

export interface RoastApiResponse {
  reactionEmoji: string;
  roastBubble: string;
  nextQuestionBubble: string;
  scoreAction: ScoreAction;
  penaltyReason: string | null;
  suggestedReplies: [string, string];
  phase: BattlePhase;
}

export interface SummaryRequestPayload {
  sisterName: string;
  bhaiScore: number;
  sisterScore: number;
  penalties: string[];
  transcript: SlidingMessage[];
}

export interface RoastReportCard {
  officialTitle: string;
  biggestExcuse: string;
  bestComeback: string;
  finalVerdict: string;
}

export interface PersistedBattleState {
  version: number;
  sisterName: string;
  screen: ScreenMode;
  round: number;
  bhaiScore: number;
  sisterScore: number;
  messages: ChatMessage[];
  usedTopicIds: string[];
  suggestedReplies: [string, string];
  deletedGagTriggered: boolean;
  penalties: string[];
  reportCard: RoastReportCard | null;
  muted: boolean;
  typingStalkerTriggered?: boolean;
  backspaceStalkerTriggered?: boolean;
  attitudeScannerTriggered?: boolean;
  attitudeScannerRevealed?: boolean;
  glitchTriggered?: boolean;
  glitchActive?: boolean;
  typingHijackTriggered?: boolean;
  mummyAmbushTriggered?: boolean;
  treatyDisagreeCount?: number;
}
