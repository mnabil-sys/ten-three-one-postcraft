# Ten Three One Postcraft

Build a web app called "10-3-1 Post Writer": a tool that writes social media posts using the 10-3-1 copywriting formula. It must be 100% frontend (Vite + React + TypeScript) with NO backend, NO Lovable Cloud, NO Supabase, NO edge functions, and NO Lovable AI. No API key is needed.

THE FORMULA
- 10 = every line is max 10 words
- 3 = exactly one emotional triplet line: 3 vivid emotional words in one line (e.g. "stressed, broken and burnt out" or "calm, clear, and free")
- 1 = end with one short, quotable punchline under 10 words

LAYOUT
- Top: title "10-3-1 Post Writer" plus a short explainer of the 10-3-1 rules.
- Below: platform tabs LinkedIn | Instagram | Facebook. Switching tabs changes the generation style, checker rules and tips.
- Two columns on desktop, stacked on mobile: left = input form, right = generated posts.

INPUT FORM
1. Topic / Offer (text input)
2. Who it's for (text input)
3. Pain or Story: what went wrong (textarea)
4. Proof / Specific Detail: number, client situation, mistake (textarea)
5. Punchline idea (text input)
6. Call To Action: what the reader should do (text input, e.g. Comment 'SLA')
Button: "Generate 3 versions". Empty fields fall back to sensible defaults and never break the app.

GENERATION (rule-based, pure TypeScript, no network calls)
Generate 3 distinct posts using templates:
1. Direct / Lesson: starts with a lesson, short declarative lines.
2. Story: starts with "I used to..." and a personal story.
3. Contrarian / Bold: starts with a bold claim like "Impressing others is a trap."
Each style has 3-4 template variants so "Regenerate" gives different output.
Rules for all versions:
- Every idea gets its own line. Every line MUST be 10 words or fewer.
- Exactly one emotional triplet line (pull 3 emotion words from the Pain field, with a built-in word bank as fallback).
- End with the punchline line, then the CTA line.
- Use the user's Proof detail in at least one line.

PLATFORM RULES
LinkedIn: professional, clean tone, no excess emojis. CTA: comment a word to get a resource. 0-3 hashtags.
Instagram: first line is a HOOK under 7 words. Warm, casual, punchy lines with a blank line between ideas. Max 3 emojis total, never in the triplet line. CTA: "Comment 'WORD' and I'll DM you". Add a "Save this for later" line. 5-8 hashtags in a separate block at the end (hashtags don't count toward the 10-word rule).
Facebook: conversational, community tone. Up to 14 lines, each still max 10 words. Include one question line to invite replies. 0-2 emojis, 0-2 hashtags. CTA: "Comment below" or "Share this with someone who needs it".

LIVE CHECKER (under each post, per platform)
- Word-count badge on every line, red if over 10.
- Checklist: all lines <=10 words, exactly one triplet, punchline under 10 words, CTA present, Proof used, hook under 7 words (Instagram only), emoji and hashtag counts within platform limits.
- Overall score like "6/7 passed" and an "Auto-trim long lines" button.
- Lines are editable inline and the checker re-runs as you type.

TIPS PANEL
3-4 short tips that change per platform (e.g. LinkedIn: post Tue-Thu mornings; Instagram: the hook decides if people tap "more").

OUTPUT ACTIONS
Copy per post, Copy all, Regenerate. Save form values in localStorage only.

ARCHITECTURE RULES (important, I will export this project and run it in Docker later)
- Put ALL post generation in one module: src/lib/generator.ts exporting generatePosts(inputs, platform) which returns Promise<Post[]>. The UI must not know how posts are made, because I will swap in an LLM later by editing only this file.
- Keep the checker (src/lib/checker.ts) and splitToLines() (src/lib/text.ts) independent of the generator, so they can validate output from any source.
- splitToLines() breaks any text into chunks of 10 words or fewer at natural punctuation.
- No remote assets: no CDN scripts, no Google Fonts links, no remote images, no analytics. Bundle fonts locally with @fontsource.
- Use standard Vite config and keep package-lock.json committed.
- Clean, modern design, fully responsive.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/258a2ba1-8f63-4216-ad1a-5ec49473e5ec).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
