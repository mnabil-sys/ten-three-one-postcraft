const WORD_PATTERN = /[\p{L}\p{N}]+(?:[’'][\p{L}\p{N}]+)*/gu;
const HASHTAG_PATTERN = /#[\p{L}\p{N}_]+/gu;

export function countWords(text: string): number {
  return text.match(WORD_PATTERN)?.length ?? 0;
}

export function isHashtagOnlyLine(line: string): boolean {
  const hashtags = line.match(HASHTAG_PATTERN) ?? [];
  return hashtags.length > 0 && line.replace(HASHTAG_PATTERN, "").trim() === "";
}

export function countLineWords(line: string): number {
  return countWords(line.replace(HASHTAG_PATTERN, ""));
}

function endsAtNaturalBreak(token: string): boolean {
  return /[.!?;:…][\])}"'’”]*$/u.test(token);
}

export function splitToLines(text: string, maxWords = 10): string[] {
  const limit = Number.isFinite(maxWords) ? Math.max(1, Math.floor(maxWords)) : 10;
  const result: string[] = [];

  for (const paragraph of text.replace(/\r\n?/gu, "\n").split("\n")) {
    const tokens = paragraph.trim().split(/\s+/u).filter(Boolean);
    let current: string[] = [];

    for (const token of tokens) {
      current.push(token);
      if (endsAtNaturalBreak(token) || countWords(current.join(" ")) >= limit) {
        result.push(current.join(" "));
        current = [];
      }
    }

    if (current.length > 0) result.push(current.join(" "));
  }

  return result;
}

export function autoTrimLongLines(text: string): string {
  return text
    .replace(/\r\n?/gu, "\n")
    .split("\n")
    .flatMap((line) => {
      if (!line.trim() || isHashtagOnlyLine(line) || countLineWords(line) <= 10) {
        return [line.trim()];
      }
      return splitToLines(line);
    })
    .join("\n");
}