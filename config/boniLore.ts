import type { BattlePhase } from "@/lib/types";

export const TOTAL_ROUNDS = 14;
export const DELETED_GAG_ROUND = 7;

export type TopicCategory =
  | "attitude"
  | "drama"
  | "excuses"
  | "laziness"
  | "arguments"
  | "daily_habits"
  | "blaming_bhai"
  | "demands"
  | "mood_swings"
  | "innocent_acting";

export interface BanterTopic {
  id: string;
  category: TopicCategory;
  phase: BattlePhase;
  promptAngle: string;
  sampleHook: string;
  defaultExcuses: [string, string];
}

export interface KillerOpener {
  id: string;
  topicId: string;
  text: string;
  suggestedReplies: [string, string];
}

/**
 * EDITABLE INSIDE JOKES:
 * Add, remove, or edit lines here anytime! Bipin will casually weave 1-2 of these
 * into mid/late rounds without forcing a rigid script.
 */
export const insideJokes: string[] = [
  "Raat 2 baje 'bas 5 minute aur phone' bolke subah 11 baje uthna",
  "Mummy ke saamne 0.2 seconds mein saint ban jaana",
  "Bipin ka charger chura ke bolna 'mera wala kharab tha'",
  "Online shopping cart mein 47 items aur bolna 'bas window shopping kar rahi hoon'",
  "Khud galti karke full confidence se bolna 'tune mujhe confuse kiya'",
  "Ek glass paani laane bola toh sudden leg pain shuru ho jaana",
  "Har mahine 'kal se gym aur diet pakka' wala fake resolution",
  "Bipin ka hoodie 'sirf aaj ke liye' bolke permanent kabza kar lena",
];

/**
 * HARDCODED KILLER OPENING QUESTIONS (0ms instant start — zero API wait):
 * Use {NAME} placeholder; replaced dynamically with ?name=... (default "BONI").
 */
export const KILLER_OPENERS: KillerOpener[] = [
  {
    id: "open-1",
    topicId: "att-1",
    text: "Aaj badi jaldi aa gayi {NAME} 👀 Bata, aaj kaunsa naya drama pending hai ya abhi script likh rahi hai?",
    suggestedReplies: ["Main toh innocent hoon 😇", "Chup kar, apna kaam dekh 🙄"],
  },
  {
    id: "open-2",
    topicId: "lazy-1",
    text: "Oyeee {NAME}, sach bata — aaj subah alarm kitni baar snooze karke 'bas 5 minute' wala scam chalaya? 😂",
    suggestedReplies: ["Sirf 2 baar, jhooth mat bol 😤", "Neend meri marzi, tu kaun? 💅"],
  },
  {
    id: "open-3",
    topicId: "blame-1",
    text: "Sun {NAME}, ghar mein jo bhi cheez gayab hoti hai uska ilzaam mujhpe aata hai... par mera charger kahan hai? 💀",
    suggestedReplies: ["Mujhe kya pata, khud dhoondh 😒", "Maine toh touch bhi nahi kiya 😇"],
  },
  {
    id: "open-4",
    topicId: "drama-1",
    text: "Welcome to the Roast Court, {NAME} ⚖️ Pehla sawaal: itna attitude free mein milta hai ya EMI pe liya hai?",
    suggestedReplies: ["Natural talent hai, tu jal mat 💅", "Tujhse toh kam hi hai Bipin 😂"],
  },
  {
    id: "open-5",
    topicId: "innocent-1",
    text: "Oye {NAME}, mummy ke saamne toh badi seedhi banti hai... aaj yahan asli roop dikha de. Ready? 💀",
    suggestedReplies: ["Main hoon hi seedhi 😇", "Aaja, aaj tera number hai 🔥"],
  },
  {
    id: "open-6",
    topicId: "demand-1",
    text: "Dekh {NAME}, aaj koi Zomato order ya UPI request nahi chalegi. Seedha bata, aaj mujhe pareshaan karne ka kya plan hai? 😂",
    suggestedReplies: ["Pehle momos mangwa de phir bataungi 🥟", "Tu khud hi pareshaan rehta hai 💀"],
  },
  {
    id: "open-7",
    topicId: "mood-1",
    text: "Check-in time {NAME}: abhi tera mood kaunse mode pe hai — 'sweet behan' ya 'bina wajah gussa'? 👀",
    suggestedReplies: ["Depends tu kitna pakata hai 🙄", "Full dangerous mode ON 🔥"],
  },
  {
    id: "open-8",
    topicId: "excuse-1",
    text: "Aaj bhaagne ka option nahi hai {NAME} 😂 Bata, pichli baar kaam se bachne ke liye kaunsa Oscar-level bahana maara tha?",
    suggestedReplies: ["Mera sach mein sar dard tha 😤", "Tu apna record dekh pehle 💀"],
  },
];

/**
 * 28 FLEXIBLE ROAST / BANTER TOPICS across 10 categories & 3 escalating phases.
 * Bipin picks one unused topic per round so topics never repeat across 14 rounds.
 */
export const BANTER_TOPICS: BanterTopic[] = [
  // === WARMUP (Rounds 1-4) ===
  {
    id: "att-1",
    category: "attitude",
    phase: "warmup",
    promptAngle: "Her royal VIP attitude at home while doing zero chores",
    sampleHook: "Waise ghar mein itna VIP attitude kis baat ka hai jab ek glass paani bhi khud nahi uthaya jaata? 😂",
    defaultExcuses: ["Main ghar ki princess hoon 👑", "Tu chhota kaam kar sakta hai Bipin"],
  },
  {
    id: "lazy-1",
    category: "laziness",
    phase: "warmup",
    promptAngle: "Waking up late and claiming 'I was awake, just resting my eyes'",
    sampleHook: "Bata, dopahar 12 baje uthke 'main toh kab se jaagi thi' bolne mein sharam nahi aati? 💀",
    defaultExcuses: ["Aankhein band karke soch rahi thi 🙄", "Beauty sleep bolte hain isko"],
  },
  {
    id: "habit-1",
    category: "daily_habits",
    phase: "warmup",
    promptAngle: "Scrolling reels for 4 hours then saying 'I have no time'",
    sampleHook: "4 ghante reels scroll karne ke baad 'mere paas bilkul time nahi hai' kaun bolta hai yaar? 😂",
    defaultExcuses: ["Wo research chal rahi thi 😌", "Tu mera screen time kyun ginta hai?"],
  },
  {
    id: "excuse-1",
    category: "excuses",
    phase: "warmup",
    promptAngle: "Instant headache or stomach ache the second a chore is mentioned",
    sampleHook: "Kaam bolte hi achanak sar dard kaise shuru ho jaata hai? Doctor bhi confuse hain tere case mein 💀",
    defaultExcuses: ["Sach mein migraine hota hai 😤", "Teri awaaz se hi hota hai"],
  },
  {
    id: "demand-1",
    category: "demands",
    phase: "warmup",
    promptAngle: "Ordering food / snacks with Bipin's money and claiming 'bas ek bite lungi'",
    sampleHook: "'Bas ek bite lungi' bolke mera aadha burger uda jaana — ye kaunsa tax hai? 😂",
    defaultExcuses: ["Sister tax hai, chupchaap de 🍔", "Tujhe sharing nahi aati bas"],
  },
  {
    id: "mood-1",
    category: "mood_swings",
    phase: "warmup",
    promptAngle: "Mood flipping from laughing to furious in 3 seconds flat",
    sampleHook: "Tera mood weather forecast se bhi zyada unpredictable hai — abhi hasi, 2 second mein gussa. Kya scene hai? 👀",
    defaultExcuses: ["Teri harkatein hi aisi hain 😒", "Multitasking bolte hain isko"],
  },
  {
    id: "habit-2",
    category: "daily_habits",
    phase: "warmup",
    promptAngle: "Phone always at 3% battery and refusing to charge it on time",
    sampleHook: "Tera phone hamesha 3% pe kyun rehta hai aur phir mera charger chahiye hota hai? 🔋😂",
    defaultExcuses: ["Thrill pasand hai mujhe 😎", "Tera charger fast charge karta hai"],
  },
  {
    id: "innocent-1",
    category: "innocent_acting",
    phase: "warmup",
    promptAngle: "Acting completely innocent with puppy eyes whenever caught",
    sampleHook: "Har kaand ke baad 'maine kya kiya 🥺' wala face kahan se seekha? Acting class lagayi thi kya?",
    defaultExcuses: ["Main toh innocent hoon 😇", "Mera chehra hi cute hai, jal mat"],
  },
  {
    id: "lazy-2",
    category: "laziness",
    phase: "warmup",
    promptAngle: "Asking someone in another room to hand her the remote right next to her",
    sampleHook: "Remote tere haath se 2 inch door hota hai, phir bhi mujhe doosre kamre se kyun bulati hai? 💀",
    defaultExcuses: ["Teri exercise kara rahi thi 😂", "Bipin kis kaam ka phir?"],
  },

  // === DRAMA CHECK (Rounds 5-10) ===
  {
    id: "drama-1",
    category: "drama",
    phase: "drama_check",
    promptAngle: "Turning a 2-second minor inconvenience into a full daily soap episode",
    sampleHook: "Chhoti si baat pe itna background music wala drama — Star Plus se offer aaya tha kya? 🎭",
    defaultExcuses: ["Overreact tu karta hai 😤", "Feelings naam ki cheez hoti hai"],
  },
  {
    id: "blame-1",
    category: "blaming_bhai",
    phase: "drama_check",
    promptAngle: "Blaming Bipin instantly whenever something breaks or goes missing at home",
    sampleHook: "Ghar mein cup toote ya Wi-Fi band ho, bina soche 'Bipin ne kiya hoga' kaise bol deti hai? 💀",
    defaultExcuses: ["90% time tu hi hota hai 😂", "Suspect #1 hamesha tu hi hai"],
  },
  {
    id: "arg-1",
    category: "arguments",
    phase: "drama_check",
    promptAngle: "Bringing up a random mistake Bipin made in 2019 when losing an argument today",
    sampleHook: "Jab aaj ke argument mein haarne lagti hai toh 2019 ki purani file kyun khol leti hai? 📁😂",
    defaultExcuses: ["Meri memory sharp hai 🧠", "History repeat hoti hai Bipin"],
  },
  {
    id: "demand-2",
    category: "demands",
    phase: "drama_check",
    promptAngle: "Stealing Bipin's oversized hoodies/t-shirts and calling them 'ours'",
    sampleHook: "Mere cupboard ke aadhe hoodies tere paas hain — rent kab degi madam? 👕💀",
    defaultExcuses: ["Mujhpe zyada achhe lagte hain 💅", "Sharing is caring, bhool gaya?"],
  },
  {
    id: "excuse-2",
    category: "excuses",
    phase: "drama_check",
    promptAngle: "Saying 'bas 2 minute mein ready hoon' when she hasn't even picked an outfit",
    sampleHook: "Tere 'bas 2 minute mein ready hoon' ka asli matlab 45 minute kyun hota hai? ⏰😂",
    defaultExcuses: ["Perfection takes time 💅", "Tu jaldi bolke khud late hota hai"],
  },
  {
    id: "innocent-2",
    category: "innocent_acting",
    phase: "drama_check",
    promptAngle: "Switching voice to ultra-sweet 'Mummy dekho na' the second Bipin roasts back",
    sampleHook: "Mummy ke aate hi teri awaaz 3 octave sweet kaise ho jaati hai? Auto-tune laga rakha hai kya? 🎤💀",
    defaultExcuses: ["Main mummy ki favourite hoon 😇", "Tujhe toh sirf chugli dikhti hai"],
  },
  {
    id: "habit-3",
    category: "daily_habits",
    phase: "drama_check",
    promptAngle: "Taking 37 selfies in the exact same pose and still saying 'ek bhi achhi nahi aayi'",
    sampleHook: "37 selfies same angle se kheench ke 'ek bhi achhi nahi aayi' bolna — camera ki kya galti hai? 📸😂",
    defaultExcuses: ["Lighting kharab thi yaar 🙄", "Tu photographer ban ja phir"],
  },
  {
    id: "mood-2",
    category: "mood_swings",
    phase: "drama_check",
    promptAngle: "Getting hangry and blaming everyone's breathing until fed",
    sampleHook: "Bhookh lagte hi tu villain arc mein kyun chali jaati hai? Khana late ho toh sabse dushmani? 🍕💀",
    defaultExcuses: ["Bhookh mein dimaag nahi chalta 😤", "Toh time pe order kar diya kar"],
  },
  {
    id: "att-2",
    category: "attitude",
    phase: "drama_check",
    promptAngle: "Replying 'hmm' or leaving on seen when Bipin asks for a tiny favor",
    sampleHook: "Khud ko kaam ho toh 10 missed calls, mera message aaye toh 3 ghante seen-zone. Waah re CEO! 💼😂",
    defaultExcuses: ["Busy rehti hoon, teri tarah free nahi 💅", "Notification nahi aaya tha"],
  },
  {
    id: "arg-2",
    category: "arguments",
    phase: "drama_check",
    promptAngle: "Saying 'chhodo mujhe baat hi nahi karni' and then continuing to argue for 20 minutes",
    sampleHook: "'Mujhe baat hi nahi karni' bolke 20 minute aur lecture dena — ye kaunsa silent treatment hai? 💀",
    defaultExcuses: ["Point clear karna zaroori tha 😤", "Tu beech mein bolta kyun hai?"],
  },
  {
    id: "blame-2",
    category: "blaming_bhai",
    phase: "drama_check",
    promptAngle: "Forgetting her own stuff and saying 'tune yaad kyun nahi dilaya'",
    sampleHook: "Khud apna samaan bhool jaati hai aur phir mujhe bolti hai 'tune yaad kyun nahi dilaya'. Main tera Google Calendar hoon? 📅😂",
    defaultExcuses: ["Bipin bada bhai hai, itna toh banta hai 🙄", "Tera dimaag free pada hai use kar"],
  },

  // === SAVAGE FINALE (Rounds 11-14) ===
  {
    id: "drama-2",
    category: "drama",
    phase: "savage_finale",
    promptAngle: "Threatening to complain to Mummy whenever losing a roast battle",
    sampleHook: "Ab sach bol — kitni baar mann kiya abhi tak mummy ko bolne ka ki Bipin pareshaan kar raha hai? 😂",
    defaultExcuses: ["Mummy ko batane ki zaroorat nahi, main kaafi hoon 🔥", "Abhi bulaun kya mummy ko? 👀"],
  },
  {
    id: "excuse-3",
    category: "excuses",
    phase: "savage_finale",
    promptAngle: "Every 'kal se life sudharungi' resolution dying by 9 AM next day",
    sampleHook: "Tere 'kal se subah 6 baje uthungi aur productive banungi' wale plan ka funeral kab hai? ⚰️💀",
    defaultExcuses: ["Monday se pakka start hai 😤", "Tera khud ka routine dekh le"],
  },
  {
    id: "arg-3",
    category: "arguments",
    phase: "savage_finale",
    promptAngle: "Never admitting she was wrong even with 4K CCTV proof",
    sampleHook: "4K CCTV footage dikha doon phir bhi 'meri galti nahi thi' bolne ka confidence kahan se laati hai? 🎥😂",
    defaultExcuses: ["Video edited hogi pakka 💅", "Galti maan na mere dictionary mein nahi"],
  },
  {
    id: "att-3",
    category: "attitude",
    phase: "savage_finale",
    promptAngle: "Acting like she's the smartest person in the room while forgetting where her glasses/phone are",
    sampleHook: "Khud ko Einstein samajhti hai aur phir phone haath mein pakad ke poore ghar mein dhoondhti hai. Explain kar! 💀",
    defaultExcuses: ["Geniuses aise hi hote hain 🧠", "Ek baar hua tha bas, chup kar"],
  },
  {
    id: "demand-3",
    category: "demands",
    phase: "savage_finale",
    promptAngle: "Asking for Rakhi/birthday gift 6 months early with a full wishlist link",
    sampleHook: "Rakhi ya birthday se 3 mahine pehle wishlist bhejna — aur phir mere gift pe 'bas itna?' bolna. Sharam hai? 🎁😂",
    defaultExcuses: ["Early planning bolte hain isko 😌", "Acha gift dega toh complain nahi karungi"],
  },
  {
    id: "innocent-3",
    category: "innocent_acting",
    phase: "savage_finale",
    promptAngle: "Claiming she never fights with Bipin when she literally starts 99% of sibling wars",
    sampleHook: "Last chance to confess: iss ghar mein 99% fights tu start karti hai ya abhi bhi innocent card khelegi? ⚖️💀",
    defaultExcuses: ["Main toh shaanti ki devi hoon 😇", "100% teri wajah se hoti hain"],
  },
  {
    id: "lazy-3",
    category: "laziness",
    phase: "savage_finale",
    promptAngle: "Treating bed as permanent citizenship and acting exhausted after doing nothing",
    sampleHook: "Din bhar bed pe lete rehke raat ko 'aaj bahut thak gayi' bolna — kaunsa pahad toda tune? 🏔️😂",
    defaultExcuses: ["Overthinking mein energy lagti hai 😮‍💨", "Tujhe jhelna hi full-time job hai"],
  },
  {
    id: "mood-3",
    category: "mood_swings",
    phase: "savage_finale",
    promptAngle: "Final boss question: admitting Bipin is funnier and unbeatable in roasts",
    sampleHook: "Final verdict se pehle maan le: roast battle mein Bipin ko harana tere syllabus ke bahar hai. Haan ya haan? 🏆💀",
    defaultExcuses: ["Sapne dekhna band kar Bipin 😂", "Scoreboard rigged hai, warna main jeet ti!"],
  },
];

export const RIGGED_PENALTIES: string[] = [
  "Overacting penalty -1",
  "Dry texting fine -1",
  "Fake innocence tax -1",
  "Attitude surcharge -1",
  "Bina logic behas -1",
  "Mummy card warning -1",
  "Weak comeback deduction -1",
  "Drama surcharge -1",
];

export function getPhaseForRound(round: number): BattlePhase {
  if (round <= 4) return "warmup";
  if (round <= 10) return "drama_check";
  return "savage_finale";
}

export function pickRandomOpener(sisterName: string): KillerOpener {
  const chosen =
    KILLER_OPENERS[Math.floor(Math.random() * KILLER_OPENERS.length)] ??
    KILLER_OPENERS[0];
  return {
    ...chosen,
    text: chosen.text.replaceAll("{NAME}", sisterName),
  };
}

export function pickNextUnusedTopic(
  nextRound: number,
  usedTopicIds: string[]
): BanterTopic | null {
  if (nextRound > TOTAL_ROUNDS) return null;
  const used = new Set(usedTopicIds);
  const targetPhase = getPhaseForRound(nextRound);

  const phasePool = BANTER_TOPICS.filter(
    (t) => t.phase === targetPhase && !used.has(t.id)
  );
  if (phasePool.length > 0) {
    return phasePool[Math.floor(Math.random() * phasePool.length)];
  }

  const anyUnused = BANTER_TOPICS.filter((t) => !used.has(t.id));
  if (anyUnused.length > 0) {
    return anyUnused[Math.floor(Math.random() * anyUnused.length)];
  }

  return BANTER_TOPICS[nextRound % BANTER_TOPICS.length];
}

export function pickInsideJokeHint(round: number): string | null {
  if (insideJokes.length === 0) return null;
  // Sprinkle inside jokes organically around rounds 4, 8, and 12
  if (round === 4 || round === 8 || round === 12) {
    return insideJokes[Math.floor(Math.random() * insideJokes.length)];
  }
  return null;
}

export function sanitizeSisterName(raw: string | null): string {
  if (!raw) return "BONI";
  const cleaned = raw.replace(/[^a-zA-Z0-9 _-]/g, "").trim().slice(0, 18);
  return cleaned ? cleaned.toUpperCase() : "BONI";
}
