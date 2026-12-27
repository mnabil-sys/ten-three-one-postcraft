import { describe, expect, it } from "vitest";

import { checkPost } from "../lib/checker";
import { generatePosts } from "../lib/generator";
import { countWords, splitToLines } from "../lib/text";
import { PLATFORMS, SAMPLE_FORM_VALUES } from "../lib/types";

describe("10-3-1 post generation", () => {
  it("keeps every version within the 10-3-1 and platform checks", async () => {
    for (const platform of PLATFORMS) {
      const posts = await generatePosts({ ...SAMPLE_FORM_VALUES, variation: 2 }, platform);
      expect(posts).toHaveLength(3);

      for (const post of posts) {
        const check = checkPost(post.content, SAMPLE_FORM_VALUES, platform);
        expect(check.score).toBe(`${check.total}/${check.total} passed`);
        expect(check.lines.every((line) => line.passed)).toBe(true);
        expect(check.lines.filter((line) => line.text.toLowerCase().includes("proof:")).length).toBeGreaterThan(0);
      }
    }
  });

  it("uses pain-field emotions for one triplet and rotates on regeneration", async () => {
    const inputs = {
      ...SAMPLE_FORM_VALUES,
      pain: "I felt stressed, broken and burnt out after launch.",
    };
    const first = await generatePosts({ ...inputs, variation: 0 }, "LinkedIn");
    const next = await generatePosts({ ...inputs, variation: 1 }, "LinkedIn");

    for (const post of first) {
      const check = checkPost(post.content, inputs, "LinkedIn");
      expect(check.items.find((item) => item.key === "triplet")?.passed).toBe(true);
    }
    expect(first.map((post) => post.content)).not.toEqual(next.map((post) => post.content));
  });

  it("splits long text into natural chunks of ten words or fewer", () => {
    const chunks = splitToLines("One two three four five. Six seven eight nine ten eleven twelve thirteen fourteen fifteen.");
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.every((line) => countWords(line) <= 10)).toBe(true);
  });

  it("falls back safely when every input is blank", async () => {
    const empty = { topic: "", audience: "", pain: "", proof: "", punchline: "", callToAction: "" };
    const posts = await generatePosts(empty, "Instagram");
    expect(posts).toHaveLength(3);
    expect(posts.every((post) => post.content.includes("Save this for later.") && post.content.includes("#"))).toBe(true);
  });
});