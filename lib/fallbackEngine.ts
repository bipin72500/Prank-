import {
  getPhaseForRound,
  RIGGED_PENALTIES,
  TOTAL_ROUNDS,
} from "@/config/boniLore";
import type {
  RoastApiResponse,
  RoastReportCard,
  RoastRequestPayload,
  SummaryRequestPayload,
} from "@/lib/types";

function pickOne<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function isEmojiOnly(text: string): boolean {
  const stripped = text.replace(
    /[\p{Emoji}\p{Emoji_Presentation}\p{Extended_Pictographic}\u200d\ufe0f\s]/gu,
    ""
  );
  return text.trim().length > 0 && stripped.length === 0;
}

function isKeyboardSmash(text: string): boolean {
  const clean = text.toLowerCase().replace(/[^a-z]/g, "");
  if (clean.length < 4) return false;
  // Check low vowel ratio or repeated smash patterns (asdfgh, jkl, qwert, zxcv)
  const smashPatterns = /(asdf|sdfg|dfgh|fghj|ghjk|hjkl|qwer|wert|erty|zxcv|xcvb|cvbn|aaaa|hhhh|kkkk|jjjj)/;
  if (smashPatterns.test(clean)) return true;
  const vowels = (clean.match(/[aeiou]/g) || []).length;
  const consonantRun = /[bcdfghjklmnpqrstvwxyz]{5,}/.test(clean);
  return (clean.length >= 6 && vowels / clean.length < 0.14) || consonantRun;
}

function isDryReply(text: string): boolean {
  const normalized = text
    .toLowerCase()
    .replace(/[.!?,\s]+/g, " ")
    .trim();
  const drySet = new Set([
    "hmm",
    "hm",
    "hmmm",
    "ok",
    "okay",
    "k",
    "kk",
    "haan",
    "ha",
    "han",
    "nahi",
    "no",
    "yes",
    "idk",
    "pata nahi",
    "whatever",
    "fine",
    "achha",
    "acha",
    "theek",
    "thik",
    "lol",
    "lmao",
    "haha",
    "bruh",
    "bro",
  ]);
  return drySet.has(normalized) || (normalized.length <= 2 && /^[a-z0-9]+$/.test(normalized));
}

export function generateFallbackRoast(
  payload: RoastRequestPayload
): RoastApiResponse {
  const { sisterName, userMessage, round, nextTopic } = payload;
  const phase = getPhaseForRound(round);
  const raw = userMessage.trim();
  const lower = raw.toLowerCase();
  const isFinalRound = round >= TOTAL_ROUNDS;

  let reactionEmoji = "😂";
  let roastBubble = "";
  let scoreAction: RoastApiResponse["scoreAction"] = "bhai_plus";
  let penaltyReason: string | null = null;

  // 1. Exact tone benchmark: Innocent acting
  if (/(innocent|seedhi|bholi|devi|angel|maine kuch nahi|touch bhi nahi)/.test(lower)) {
    reactionEmoji = "💀";
    roastBubble = pickOne([
      "Haan bilkul, aur main NASA ka chairman hoon. 💀",
      `Itni innocent hoti ${sisterName} toh aaj court mein nahi khadi hoti. 💀`,
      "Oscar committee ko bulao, madam ka innocent audition chal raha hai. 😂",
    ]);
    scoreAction = "penalty";
    penaltyReason = "Fake innocence tax -1";
  }
  // 2. Exact tone benchmark: Shut up / Chup kar
  else if (/(chup|shut up|shutup|bakwas band|band kar|nikal|chal hat)/.test(lower)) {
    reactionEmoji = "😂";
    roastBubble = pickOne([
      "Argument khatam, madam ka shutdown mode ON. 😂",
      "'Chup kar' bolna matlab officially haar maan li. Note kar liya! 💀",
      "Jab logic khatam ho jaaye toh 'chup kar' hi bachta hai na. 😂",
    ]);
    scoreAction = "bhai_plus";
  }
  // 3. Keyboard smash / gibberish
  else if (isKeyboardSmash(raw)) {
    reactionEmoji = "🤨";
    roastBubble = pickOne([
      `"${raw.slice(0, 12)}" — keyboard pe sar maar diya ya roast sunke hang ho gayi? 💀`,
      "Ye kaunsi alien bhasha hai? Lagta hai madam ka brain.exe crash ho gaya. 😂",
      "Typing skills bhi teri tarah panic mode mein aa gayi kya? 💀",
    ]);
    scoreAction = "penalty";
    penaltyReason = "Keyboard smash penalty -1";
  }
  // 4. Emoji-only reply
  else if (isEmojiOnly(raw)) {
    reactionEmoji = "🙄";
    roastBubble = pickOne([
      `Sirf ${raw.slice(0, 6)} bhejke smart ban rahi hai? Shabd khatam ho gaye kya? 😂`,
      "Emoji ke peeche chhupne se sach nahi badlega madam. 💀",
      "Full essay bolti thi mummy ke saamne, yahan sirf emoji? Weak! 😂",
    ]);
    scoreAction = "penalty";
    penaltyReason = "Emoji hiding fine -1";
  }
  // 5. Dry one-word texting
  else if (isDryReply(raw)) {
    reactionEmoji = "😴";
    roastBubble = pickOne([
      `"${raw}"?? Itna dry reply toh Rajasthan ke registan mein bhi nahi milta. 💀`,
      `Bas "${raw}"? Lagta hai ${sisterName} ka comeback battery 1% pe hai. 😂`,
      "Dry texting ka national award tere naam pakka hai aaj. 💀",
    ]);
    scoreAction = "penalty";
    penaltyReason = "Dry texting fine -1";
  }
  // 6. Mummy / Papa threat
  else if (/(mummy|mom|maa|papa|dad|bata dungi|bol dungi|complain)/.test(lower)) {
    reactionEmoji = "🚨";
    roastBubble = pickOne([
      "Lo aa gaya classic Mummy-card! Khud se nahi lad sakti kya? 😂",
      "Mummy bhi bolengi 'dono chup raho', par teri acting pakdi jayegi. 💀",
    ]);
    scoreAction = "penalty";
    penaltyReason = "Mummy card warning -1";
  }
  // 7. Blaming Bipin / "tu" counter-attack
  else if (/(tu khud|tujhe|tera|teri|bhai tu|tu bhi|jal mat|jealous)/.test(lower)) {
    reactionEmoji = "🔥";
    roastBubble = pickOne([
      "Reverse Uno card chalane ki koshish achhi thi, par reject ho gaya. 💀",
      "Khud pe aayi toh seedha mujhpe shift kar diya — classic deflection! 😂",
      `Nice try ${sisterName}, par aaj spotlight sirf tere upar hai. 😎`,
    ]);
    scoreAction = round % 4 === 0 ? "sister_plus" : "bhai_plus";
  }
  // 8. Food / shopping / money tangent
  else if (/(momos|pizza|burger|khana|food|zomato|swiggy|paise|upi|gift|shopping)/.test(lower)) {
    reactionEmoji = "🍕";
    roastBubble = pickOne([
      "Har baat ghum-phir ke khane ya paise pe kaise aa jaati hai teri? 😂",
      "Roast battle chal rahi hai, Zomato customer care nahi hai ye! 💀",
    ]);
    scoreAction = "penalty";
    penaltyReason = "Bribe attempt penalty -1";
  }
  // 9. General adaptive comeback / weird or off-topic answer
  else {
    reactionEmoji = pickOne(["💀", "😂", "🤨", "🔥", "🤡"]);
    const snippet = raw.length > 26 ? `${raw.slice(0, 26)}...` : raw;
    roastBubble = pickOne([
      `"${snippet}" — Bipin ye kya logic tha? Overacting ke 100 number. 💀`,
      `Wah ${sisterName}, "${snippet}" bolke khud ko lawyer samajh rahi hai kya? 😂`,
      `Itna confidence "${snippet}" bolne mein... mujhe bhi chahiye ye delusion. 💀`,
      `Achha "${snippet}"? Theek hai, screenshot le liya maine, mummy ko dikhaunga. 😂`,
    ]);
    if (round % 3 === 0) {
      scoreAction = "penalty";
      penaltyReason = pickOne(RIGGED_PENALTIES);
    } else if (raw.length > 35 && round % 5 === 0) {
      scoreAction = "sister_plus";
    } else {
      scoreAction = "bhai_plus";
    }
  }

  const nextQuestionBubble = isFinalRound
    ? `Bas ${sisterName}, 14 rounds khatam! Ab tera official Roast Report Card print ho raha hai... taiyaar reh 💀🏆`
    : nextTopic?.sampleHook ??
      `Achha chal aage badh ${sisterName}, agla sawaal: aaj tak ka sabse bada bahana kaunsa maara tune? 😂`;

  const suggestedReplies: [string, string] = isFinalRound
    ? ["Result dikha jaldi 🏆", "Scoreboard rigged hai 💀"]
    : nextTopic?.defaultExcuses ?? [
        "Main toh innocent hoon 😇",
        "Chup kar, zyada mat bol 🙄",
      ];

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

export function generateFallbackSummary(
  payload: SummaryRequestPayload
): RoastReportCard {
  const { sisterName, transcript, penalties } = payload;
  const sisterLines = transcript
    .filter((m) => m.sender === "sister")
    .map((m) => m.text.trim())
    .filter(Boolean);

  const longestLine =
    [...sisterLines].sort((a, b) => b.length - a.length)[0] ??
    "Main toh innocent hoon 😇";

  const excuseCandidate =
    sisterLines.find((line) =>
      /(innocent|nahi|pata|dard|busy|time|bhool|sorry|mummy)/i.test(line)
    ) ??
    sisterLines[0] ??
    "Main toh innocent hoon, maine kuch nahi kiya!";

  const clip = (s: string, max = 72) =>
    s.length > max ? `${s.slice(0, max - 1)}…` : s;

  const titles = [
    "Chief Drama Officer (CDO) 🎭",
    "National Excuse Champion 🏆",
    "Part-Time Innocent, Full-Time Menace 💀",
    "CEO of Overacting & Attitude 💅",
  ];

  const penaltyNote =
    penalties.length > 0
      ? ` ${penalties.length} rigged penalties khaake bhi ladti rahi.`
      : "";

  return {
    officialTitle: pickOne(titles),
    biggestExcuse: `"${clip(excuseCandidate)}"`,
    bestComeback: `"${clip(longestLine)}"`,
    finalVerdict: `${sisterName} ne poori koshish ki Bipin ko harane ki, par roast department unbeaten raha.${penaltyNote} Kal phir aana, next round pending hai! 😂`,
  };
}
