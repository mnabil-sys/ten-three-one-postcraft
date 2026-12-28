import { countLineWords, countWords, isHashtagOnlyLine } from "./text";
import { SAMPLE_FORM_VALUES, type CheckItem, type FormValues, type Platform, type PostCheck } from "./types";

const HASHTAG_PATTERN = /#[\p{L}\p{N}_]+/gu;
const EMOTION_TERMS = [
  "burnt out", "burned out", "overwhelmed", "discouraged", "frustrated", "exhausted", "confident",
  "uncertain", "embarrassed", "resentful", "motivated", "optimistic", "stressed", "scattered", "anxious",
  "drained", "hesitant", "defeated", "peaceful", "inspired", "worried", "panicked", "ashamed", "doubtful",
  "relieved", "hopeful", "trapped", "tense", "afraid", "focused", "secure", "energized", "broken", "stuck",
  "confused", "lonely", "angry", "tired", "happy", "proud", "calm", "clear", "free", "lost", "sad",
];
const EMOTION_PATTERN = new RegExp(
  `\\b(?:${EMOTION_TERMS.map((term) => term.replace(/\s+/gu, "\\s+")).join("|")})\\b`,
  "giu",
);
const PROOF_STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "been", "but", "by", "for", "from", "had", "has", "have",
  "he", "her", "i", "in", "into", "is", "it", "its", "me", "my", "of", "on", "or", "our", "she", "that",
  "the", "their", "them", "there", "this", "three", "to", "two", "was", "we", "were", "when", "who", "with",
  "you", "your", "one",
]);

function nonEmptyLines(content: string): string[] {
  return content.replace(/\r\n?/gu, "\n").split("\n").map((line) => line.trim()).filter(Boolean);
}

function countEmotions(line: string): number {
  return Array.from(line.matchAll(new RegExp(EMOTION_PATTERN.source, "giu"))).length;
}

function hasExpectedCta(lines: string[], platform: Platform): boolean {
  if (platform === "LinkedIn") {
    return lines.some((line) => /^comment\s+['"][^'"]+['"]\s+and\s+i['’]ll\s+send\s+the\s+(?:guide|checklist|template|resource)\.?$/iu.test(line));
  }
  if (platform === "Instagram") {
    return lines.some((line) => /^comment\s+['"][^'"]+['"]\s+and\s+i['’]ll\s+dm\s+you\.?$/iu.test(line));
  }
  return lines.some((line) => /^(?:comment below|share this with someone who needs it)\b/iu.test(line));
}

function proofIsUsed(content: string, inputs: FormValues): boolean {
  const proof = inputs.proof.trim() || SAMPLE_FORM_VALUES.proof;
  const significantTokens = (proof.match(/[\p{L}\p{N}]+/gu) ?? [])
    .map((word) => word.toLowerCase())
    .filter((word) => !PROOF_STOP_WORDS.has(word) && !EMOTION_TERMS.includes(word));
  if (significantTokens.length === 0) return content.toLowerCase().includes(proof.toLowerCase());

  const required = Math.min(3, significantTokens.length);
  const normalizedContent = content.toLowerCase().replace(HASHTAG_PATTERN, "");
  const matched = significantTokens.filter((word) =>
    new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}\\b`, "iu").test(normalizedContent),
  ).length;
  return matched >= required;
}

function hasPlatformLimits(lines: string[], platform: Platform, content: string): boolean {
  const hashtagCount = content.match(HASHTAG_PATTERN)?.length ?? 0;
  const emojiCount = content.match(/\p{Extended_Pictographic}/gu)?.length ?? 0;
  const hashtagLines = lines.filter((line) => (line.match(HASHTAG_PATTERN)?.length ?? 0) > 0);
  const firstHashtagLine = lines.findIndex((line) => (line.match(HASHTAG_PATTERN)?.length ?? 0) > 0);
  const separatedInstagramTags = firstHashtagLine >= 0
    && lines.slice(firstHashtagLine).every(isHashtagOnlyLine)
    && isHashtagOnlyLine(lines.at(-1) ?? "");
  const tripletHasNoEmoji = lines
    .filter((line) => countEmotions(line) === 3)
    .every((line) => !/\p{Extended_Pictographic}/u.test(line));

  if (platform === "Instagram") return hashtagCount >= 5 && hashtagCount <= 8 && emojiCount <= 3 && separatedInstagramTags && tripletHasNoEmoji;
  if (platform === "Facebook") return hashtagCount <= 2 && emojiCount <= 2 && lines.length <= 14;
  return hashtagCount <= 3 && emojiCount <= 1;
}

function isReplyQuestion(lines: string[]): boolean {
  return lines.filter((line) => line.endsWith("?")).length === 1;
}

export function checkPost(content: string, inputs: FormValues, platform: Platform): PostCheck {
  const lines = nonEmptyLines(content);
  const lineChecks = lines.map((text) => {
    const isHashtagLine = isHashtagOnlyLine(text);
    const words = countLineWords(text);
    return { text, words, passed: isHashtagLine || words <= 10, isHashtagLine };
  });
  const allLinesPass = lineChecks.every((line) => line.passed);
  const tripletCount = lines.filter((line) => countEmotions(line) === 3).length;
  const ctaIndex = lines.findIndex((line) => {
    if (platform === "LinkedIn") return /^comment\s+['"]/iu.test(line) && /\bsend\s+the\s+(?:guide|checklist|template|resource)\b/iu.test(line);
    if (platform === "Instagram") return /^comment\s+['"]/iu.test(line) && /\bdm\s+you\b/iu.test(line);
    return /^(?:comment below|share this with someone who needs it)\b/iu.test(line);
  });
  const punchline = ctaIndex > 0 ? lines[ctaIndex - 1] ?? "" : "";
  const punchlineWords = countWords(punchline);
  const items: CheckItem[] = [
    { key: "line-length", label: "Every line is 10 words or fewer", passed: allLinesPass },
    { key: "triplet", label: "Exactly one emotional triplet", passed: tripletCount === 1 },
    { key: "punchline", label: "Punchline is under 10 words", passed: ctaIndex > 0 && punchlineWords < 10 },
    { key: "cta", label: "Platform CTA is present", passed: hasExpectedCta(lines, platform) },
    { key: "proof", label: "Specific proof is used", passed: proofIsUsed(content, inputs) },
  ];

  if (platform === "Instagram") {
    const hook = lines[0] ?? "";
    items.push({ key: "hook", label: "Hook is under 7 words", passed: countWords(hook) < 7 });
  }
  items.push({ key: "platform-limits", label: "Emoji and hashtag limits are met", passed: hasPlatformLimits(lines, platform, content) });
  if (platform === "Facebook") {
    items.push({ key: "question", label: "One reply-friendly question", passed: isReplyQuestion(lines) });
  }

  const passed = items.filter((item) => item.passed).length;
  return {
    items,
    lines: lineChecks,
    passed,
    total: items.length,
    score: `${passed}/${items.length} passed`,
  };
}

export { countWords };