import { countWords, splitToLines } from "./text";
import { SAMPLE_FORM_VALUES, type FormValues, type GenerationInputs, type GeneratedPost, type Platform } from "./types";

type StyleKey = "direct" | "story" | "bold";

const STYLE_ORDER: StyleKey[] = ["direct", "story", "bold"];

const STYLE_LABELS: Record<StyleKey, string> = {
  direct: "Direct / Lesson",
  story: "Story",
  bold: "Contrarian / Bold",
};

const OPENERS: Record<Platform, Record<StyleKey, string[]>> = {
  LinkedIn: {
    direct: [
      "The lesson: clarity beats constant posting.",
      "The lesson: make the next step obvious.",
      "The lesson: specific beats impressive.",
      "The lesson: one promise beats ten tips.",
    ],
    story: [
      "I used to overthink every post.",
      "I used to rewrite the first line endlessly.",
      "I used to think longer meant better.",
      "I used to chase every new tactic.",
    ],
    bold: [
      "More posts won't fix a fuzzy offer.",
      "Busy content can hide a weak promise.",
      "Perfect copy is slowing your message down.",
      "Going viral isn't the same as growing.",
    ],
  },
  Instagram: {
    direct: [
      "A clear promise beats more posting.",
      "Short posts start with one lesson.",
      "Make the next step feel simple.",
      "One sharp idea is enough today.",
    ],
    story: [
      "I used to dread posting.",
      "I used to rewrite every hook.",
      "I used to make each post longer.",
      "I used to chase every new trend.",
    ],
    bold: [
      "More posts won't fix fuzzy messaging.",
      "Perfect captions are a trap.",
      "Daily posting isn't a strategy.",
      "Viral reach won't repair a weak offer.",
    ],
  },
  Facebook: {
    direct: [
      "The lesson: simple messages invite better replies.",
      "The lesson: lead with what people need.",
      "The lesson: helpful beats impressive every time.",
      "The lesson: one clear promise starts conversation.",
    ],
    story: [
      "I used to make this harder.",
      "I used to rewrite the same post.",
      "I used to explain every little detail.",
      "I used to think louder meant clearer.",
    ],
    bold: [
      "More content won't fix a fuzzy offer.",
      "Perfect posts can stop real conversation.",
      "Busy marketing can hide a simple problem.",
      "Going viral isn't the same as helping.",
    ],
  },
};

const PAYOFFS: Record<StyleKey, string[]> = {
  direct: [
    "Give readers one small next step.",
    "Make the useful part easy to repeat.",
    "Lead with the result, not the jargon.",
    "Clear beats clever when people are busy.",
  ],
  story: [
    "One clearer step changed the conversation.",
    "A simpler message finally felt like me.",
    "The shorter version started better conversations.",
    "That small change made sharing feel easier.",
  ],
  bold: [
    "Trade more noise for one useful next step.",
    "Make the promise clear before adding more.",
    "Say less. Make the outcome easier to see.",
    "Start with a real result, not more volume.",
  ],
};

const EMOTION_BANK: string[][] = [
  ["stressed", "scattered", "overwhelmed"],
  ["anxious", "drained", "uncertain"],
  ["frustrated", "stuck", "exhausted"],
  ["calm", "clear", "confident"],
];

const EMOTION_TERMS = [
  "burnt out",
  "burned out",
  "overwhelmed",
  "discouraged",
  "frustrated",
  "exhausted",
  "confident",
  "uncertain",
  "embarrassed",
  "resentful",
  "motivated",
  "optimistic",
  "stressed",
  "scattered",
  "anxious",
  "drained",
  "hesitant",
  "defeated",
  "peaceful",
  "inspired",
  "worried",
  "panicked",
  "ashamed",
  "doubtful",
  "relieved",
  "hopeful",
  "trapped",
  "tense",
  "afraid",
  "focused",
  "secure",
  "energized",
  "broken",
  "stuck",
  "confused",
  "lonely",
  "angry",
  "tired",
  "happy",
  "proud",
  "calm",
  "clear",
  "free",
  "lost",
  "sad",
];

const EMOTION_PATTERN = new RegExp(
  `\\b(?:${EMOTION_TERMS.map((term) => term.replace(/\s+/gu, "\\s+")).join("|")})\\b`,
  "giu",
);

const EMOTION_STOP_WORDS = new Set(EMOTION_TERMS.flatMap((term) => term.split(" ")));

function compact(value: string, fallback: string, maxWords: number): string {
  const normalized = value.replace(/[?]/gu, ".").replace(/\s+/gu, " ").trim() || fallback;
  const firstLine = splitToLines(normalized, maxWords)[0];
  return firstLine ?? fallback;
}

function selectEmotions(pain: string, variation: number): [string, string, string] {
  const extracted = Array.from(pain.matchAll(new RegExp(EMOTION_PATTERN.source, "giu")), (match) =>
    (match[0] ?? "").toLowerCase(),
  );
  const chosen: string[] = [];

  for (const emotion of extracted) {
    if (!chosen.includes(emotion)) chosen.push(emotion);
    if (chosen.length === 3) break;
  }

  const bankIndex = Math.abs(variation) % EMOTION_BANK.length;
  const fallbackBank = EMOTION_BANK[bankIndex] ?? EMOTION_BANK[0] ?? ["stressed", "scattered", "overwhelmed"];
  for (const emotion of fallbackBank) {
    if (chosen.length === 3) break;
    if (!chosen.includes(emotion)) chosen.push(emotion);
  }
  for (const emotion of ["stressed", "stuck", "calm", "clear"]) {
    if (chosen.length === 3) break;
    if (!chosen.includes(emotion)) chosen.push(emotion);
  }

  return [chosen[0] ?? "stressed", chosen[1] ?? "scattered", chosen[2] ?? "overwhelmed"];
}

function neutralPain(pain: string): string {
  const matches = pain.match(new RegExp(EMOTION_PATTERN.source, "giu")) ?? [];
  if (matches.length === 0) return compact(pain, "The process took more effort than it should.", 9);

  let remainder = pain.replace(new RegExp(EMOTION_PATTERN.source, "giu"), " ");
  remainder = remainder
    .replace(/\b(?:and|but|or|because|when|after|before)\b/giu, " ")
    .replace(/\b(?:i|we|they|he|she)\s+(?:was|were|felt|became|got)\b/giu, " ")
    .replace(/[?.,;:!]+/gu, " ")
    .replace(/\s+/gu, " ")
    .trim();
  const usefulWords = remainder
    .toLowerCase()
    .match(/[\p{L}\p{N}]+/gu)
    ?.filter((word) => !EMOTION_STOP_WORDS.has(word) && !["i", "we", "the", "a", "an", "to", "of"].includes(word))
    .length ?? 0;

  if (usefulWords >= 2) return compact(`The challenge: ${remainder}.`, "The process took more effort than it should.", 10);
  return "The process took more effort than it should.";
}

function getProofLines(proof: string): string[] {
  const chunks = splitToLines(proof, 8).slice(0, 2);
  const safeChunks = chunks.map((chunk) => chunk.replace(new RegExp(EMOTION_PATTERN.source, "giu"), "a challenge"));
  const first = safeChunks[0];
  if (!first) return ["Proof: one detail made the difference."];
  return [`Proof: ${first}`, ...safeChunks.slice(1)];
}

function choose<T>(items: T[], index: number, fallback: T): T {
  return items[index] ?? fallback;
}

function getCtaWord(callToAction: string): string {
  const quoted = callToAction.match(/["'“‘]([\p{L}\p{N}_-]{1,16})["'”’]/u)?.[1];
  if (quoted) return quoted.toUpperCase();
  const commentWord = callToAction.match(/\b(?:comment|reply)\s+([A-Z][A-Z0-9_-]{1,15})\b/u)?.[1];
  return commentWord?.toUpperCase() ?? "GUIDE";
}

function makeCta(platform: Platform, keyword: string): string {
  if (platform === "Instagram") return `Comment '${keyword}' and I'll DM you.`;
  if (platform === "Facebook") return "Comment below or share this with someone who needs it.";
  return `Comment '${keyword}' and I'll send the guide.`;
}

function withDefaults(inputs: FormValues): FormValues {
  return {
    topic: inputs.topic.trim() || SAMPLE_FORM_VALUES.topic,
    audience: inputs.audience.trim() || SAMPLE_FORM_VALUES.audience,
    pain: inputs.pain.trim() || SAMPLE_FORM_VALUES.pain,
    proof: inputs.proof.trim() || SAMPLE_FORM_VALUES.proof,
    punchline: inputs.punchline.trim() || SAMPLE_FORM_VALUES.punchline,
    callToAction: inputs.callToAction.trim() || SAMPLE_FORM_VALUES.callToAction,
  };
}

function makePost(
  style: StyleKey,
  styleIndex: number,
  inputs: FormValues,
  platform: Platform,
  variation: number,
): GeneratedPost {
  const variantIndex = (variation + styleIndex) % 4;
  const openers = OPENERS[platform][style];
  const opener = choose(openers, variantIndex, openers[0] ?? "Start with one clear idea.");
  const topic = compact(inputs.topic, SAMPLE_FORM_VALUES.topic, 4);
  const audience = compact(inputs.audience, SAMPLE_FORM_VALUES.audience, 5);
  const pain = neutralPain(inputs.pain);
  const proofLines = getProofLines(inputs.proof);
  const emotions = selectEmotions(inputs.pain, variation);
  const triplet = `${emotions[0]}, ${emotions[1]}, and ${emotions[2]}`;
  const punchline = compact(inputs.punchline, SAMPLE_FORM_VALUES.punchline, 9);
  const payoff = choose(PAYOFFS[style], variantIndex, PAYOFFS[style][0] ?? "Make the next step clear.");
  const topicLine = compact(`${topic} works better with one clear next step.`, `${topic} deserves one clear next step.`, 10);
  const audienceLine = compact(`For ${audience}, start with one useful promise.`, "For your audience, start with one useful promise.", 10);
  const keyword = getCtaWord(inputs.callToAction);

  const lines: string[] = [opener, topicLine, audienceLine];
  if (style === "story") {
    lines.push(pain, ...proofLines, triplet, payoff);
  } else if (style === "bold") {
    lines.push(proofLines[0] ?? "Proof: one detail made the difference.", pain);
    if (proofLines.length > 1) lines.push(...proofLines.slice(1));
    lines.push(triplet, payoff);
  } else {
    lines.push(pain, ...proofLines, triplet, payoff);
  }

  if (platform === "Facebook") {
    lines.push(compact(`What would make ${topic} easier for you?`, "What would make this easier for you?", 10));
  }

  lines.push(punchline, makeCta(platform, keyword));

  if (platform === "Instagram") {
    lines.push("Save this for later.");
    const topicTag = topic.replace(/[^\p{L}\p{N}]+/gu, "");
    const firstTag = topicTag ? `#${topicTag}` : "#ContentIdeas";
    const hashtagLine = [firstTag, "#SocialMediaTips", "#Copywriting", "#ContentStrategy", "#CreatorTips", "#Marketing"]
      .filter((tag, index, tags) => tags.indexOf(tag) === index)
      .slice(0, 6)
      .join(" ");
    lines.push(hashtagLine);
  }

  const content = platform === "Instagram" ? lines.join("\n\n") : lines.join("\n");
  return {
    id: `${platform.toLowerCase()}-${style}-${variation}`,
    style: STYLE_LABELS[style],
    content,
  };
}

export async function generatePosts(inputs: GenerationInputs, platform: Platform): Promise<GeneratedPost[]> {
  const normalized = withDefaults(inputs);
  const rawVariation = inputs.variation ?? 0;
  const variation = Number.isFinite(rawVariation) ? Math.abs(Math.trunc(rawVariation)) : 0;
  return STYLE_ORDER.map((style, index) => makePost(style, index, normalized, platform, variation));
}

export { countWords };