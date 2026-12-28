import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Clipboard, ClipboardCheck, Facebook, Instagram, Lightbulb, Linkedin, RefreshCw, Sparkles, WandSparkles } from "lucide-react";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/newsreader";

import { checkPost } from "../lib/checker";
import { generatePosts } from "../lib/generator";
import { loadFormValues, saveFormValues } from "../lib/storage";
import { autoTrimLongLines } from "../lib/text";
import { PLATFORMS, SAMPLE_FORM_VALUES, type FormValues, type GeneratedPost, type Platform } from "../lib/types";

const TIPS: Record<Platform, string[]> = {
  LinkedIn: [
    "Try Tuesday through Thursday mornings, then follow your audience's rhythm.",
    "Specific client details build trust faster than broad claims.",
    "Make your comment keyword easy to remember and spell.",
    "A useful post gives people one idea worth trying today.",
  ],
  Instagram: [
    "Your hook decides whether people tap “more.”",
    "Leave breathing room between ideas; short lines invite a pause.",
    "A save-worthy post teaches one useful thing clearly.",
    "Pair this caption with a photo or carousel that supports its promise.",
  ],
  Facebook: [
    "Ask a real question people can answer from experience.",
    "A warm story often starts a better conversation than a polished pitch.",
    "Reply to early comments to keep the conversation welcoming.",
    "Share a detail your community can recognize in their own lives.",
  ],
};

const FIELD_LABELS: Record<keyof FormValues, string> = {
  topic: "Topic / Offer",
  audience: "Who it's for",
  pain: "Pain or Story: what went wrong",
  proof: "Proof / Specific Detail",
  punchline: "Punchline idea",
  callToAction: "Call To Action",
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "10-3-1 Post Writer — Social post drafts, checked line by line" },
      { name: "description", content: "Write three social post drafts with the 10-3-1 formula, then edit and check every line." },
      { property: "og:title", content: "10-3-1 Post Writer" },
      { property: "og:description", content: "Draft, edit, and check social posts with the 10-3-1 formula." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function PlatformIcon({ platform }: { platform: Platform }) {
  if (platform === "LinkedIn") return <Linkedin aria-hidden="true" />;
  if (platform === "Instagram") return <Instagram aria-hidden="true" />;
  return <Facebook aria-hidden="true" />;
}

function Index() {
  const [form, setForm] = useState<FormValues>(SAMPLE_FORM_VALUES);
  const [platform, setPlatform] = useState<Platform>("LinkedIn");
  const [posts, setPosts] = useState<GeneratedPost[]>([]);
  const [ready, setReady] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [copyError, setCopyError] = useState(false);
  const formRef = useRef(form);
  const variationRef = useRef(0);

  formRef.current = form;

  useEffect(() => {
    setForm(loadFormValues());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    let current = true;
    setIsGenerating(true);
    void generatePosts({ ...formRef.current, variation: variationRef.current }, platform).then((drafts) => {
      if (current) {
        setPosts(drafts);
        setIsGenerating(false);
      }
    });
    return () => {
      current = false;
    };
  }, [platform, ready]);

  useEffect(() => {
    if (ready) saveFormValues(form);
  }, [form, ready]);

  function updateField(field: keyof FormValues, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function generate(revision: number) {
    variationRef.current = revision;
    setIsGenerating(true);
    setCopied(null);
    void generatePosts({ ...form, variation: revision }, platform).then((drafts) => {
      setPosts(drafts);
      setIsGenerating(false);
    });
  }

  async function copyText(key: string, text: string) {
    setCopyError(false);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
    } catch {
      setCopied(null);
      setCopyError(true);
    }
  }

  function updatePost(postId: string, content: string) {
    setPosts((current) => current.map((post) => (post.id === postId ? { ...post, content } : post)));
    setCopied(null);
  }

  const iconForPlatform = (value: Platform) => <PlatformIcon platform={value} />;

  return (
    <main className="writer-shell">
      <header className="topbar">
        <a className="brand-lockup" href="#top" aria-label="10-3-1 Post Writer home">
          <span className="brand-mark" aria-hidden="true"><span>10</span><i /><span>3</span><i /><span>1</span></span>
          <span className="brand-name">Post Writer</span>
        </a>
        <div className="local-badge"><span className="local-dot" /> Private by design <span className="badge-divider" /> Saved in this browser</div>
      </header>

      <section className="intro" id="top" aria-labelledby="page-title">
        <div className="intro-copy">
          <div className="eyebrow"><span className="eyebrow-rule" /> A writing tool for clearer ideas</div>
          <h1 id="page-title">10-3-1 <span>Post Writer</span></h1>
          <p className="intro-description">Turn one good idea into three posts people can actually finish.</p>
        </div>
        <div className="formula-card" aria-label="The 10-3-1 formula">
          <div className="formula-step"><b>10</b><span>words max<br />per line</span></div>
          <span className="formula-divider" aria-hidden="true">·</span>
          <div className="formula-step"><b>3</b><span>emotional words<br />in one triplet</span></div>
          <span className="formula-divider" aria-hidden="true">·</span>
          <div className="formula-step"><b>1</b><span>short, quotable<br />punchline</span></div>
        </div>
      </section>

      <section className="platform-section" aria-label="Choose a social platform">
        <div className="platform-heading">
          <div>
            <p className="section-kicker">01 <span>Choose your platform</span></p>
            <p className="platform-caption">Each one gets its own tone, CTA, and checker.</p>
          </div>
          <div className="platform-tabs" role="tablist" aria-label="Social platform">
            {PLATFORMS.map((value) => (
              <button
                key={value}
                type="button"
                role="tab"
                id={`tab-${value.toLowerCase()}`}
                aria-selected={platform === value}
                aria-controls="writer-workspace"
                className={`platform-tab${platform === value ? " is-active" : ""}`}
                onClick={() => setPlatform(value)}
              >
                {iconForPlatform(value)}
                <span>{value}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="workspace" id="writer-workspace" role="tabpanel" aria-labelledby={`tab-${platform.toLowerCase()}`}>
        <aside className="input-column">
          <section className="panel input-panel" aria-labelledby="brief-title">
            <div className="panel-heading">
              <div>
                <p className="section-kicker">02 <span>Your brief</span></p>
                <h2 id="brief-title">Start with the details.</h2>
              </div>
              <span className="example-chip">Example brief</span>
            </div>
            <p className="panel-intro">A little context makes the drafts sound like you.</p>

            <form className="brief-form" onSubmit={(event) => { event.preventDefault(); generate(variationRef.current + 1); }}>
              {(Object.keys(FIELD_LABELS) as Array<keyof FormValues>).map((field) => {
                const multiline = field === "pain" || field === "proof";
                const placeholder = field === "topic"
                  ? "e.g. A simple onboarding checklist"
                  : field === "audience"
                    ? "e.g. Independent consultants"
                    : field === "pain"
                      ? "What was frustrating, confusing, or taking too long?"
                      : field === "proof"
                        ? "A number, client detail, or specific mistake"
                        : field === "punchline"
                          ? "e.g. Clarity scales."
                          : "e.g. Comment 'SLA' to get the checklist";

                return (
                  <label className={`field${multiline ? " field-multiline" : ""}`} key={field} htmlFor={`field-${field}`}>
                    <span className="field-label">{FIELD_LABELS[field]}</span>
                    {multiline ? (
                      <textarea
                        id={`field-${field}`}
                        value={form[field]}
                        placeholder={placeholder}
                        rows={field === "pain" ? 3 : 2}
                        onChange={(event) => updateField(field, event.target.value)}
                      />
                    ) : (
                      <input
                        id={`field-${field}`}
                        type="text"
                        value={form[field]}
                        placeholder={placeholder}
                        onChange={(event) => updateField(field, event.target.value)}
                      />
                    )}
                  </label>
                );
              })}

              <button className="primary-button generate-button" type="submit" disabled={isGenerating}>
                {isGenerating ? <RefreshCw className="spin-icon" aria-hidden="true" /> : <Sparkles aria-hidden="true" />}
                <span>{isGenerating ? "Writing drafts…" : "Generate 3 versions"}</span>
                {!isGenerating && <span className="button-arrow" aria-hidden="true">↗</span>}
              </button>
              <p className="form-footnote"><Check aria-hidden="true" /> Empty fields use safe examples. Nothing leaves this page.</p>
            </form>
          </section>

          <section className="panel tips-panel" aria-labelledby="tips-title">
            <div className="tips-title-row">
              <span className="tip-icon"><Lightbulb aria-hidden="true" /></span>
              <div><p className="section-kicker">A little guidance</p><h2 id="tips-title">Make it land on {platform}.</h2></div>
            </div>
            <ul className="tips-list">
              {TIPS[platform].map((tip) => <li key={tip}><span className="tip-bullet" />{tip}</li>)}
            </ul>
          </section>
        </aside>

        <section className="output-column" aria-labelledby="drafts-title">
          <div className="output-heading">
            <div>
              <p className="section-kicker">03 <span>Your drafts</span></p>
              <h2 id="drafts-title">Three ways to say it.</h2>
              <p className="output-caption">Edit any line. Your score updates as you write.</p>
            </div>
            <div className="output-actions">
              <button className="quiet-button" type="button" onClick={() => void copyText("all", posts.map((post) => post.content).join("\n\n———\n\n"))} disabled={posts.length === 0}>
                {copied === "all" ? <ClipboardCheck aria-hidden="true" /> : <Clipboard aria-hidden="true" />}
                {copied === "all" ? "Copied all" : "Copy all"}
              </button>
              <button className="quiet-button regenerate-button" type="button" onClick={() => generate(variationRef.current + 1)} disabled={isGenerating}>
                <RefreshCw aria-hidden="true" /> Regenerate
              </button>
            </div>
          </div>

          {copyError && <p className="copy-error" role="status">Clipboard access is unavailable in this browser.</p>}

          {posts.length === 0 ? (
            <div className="empty-drafts"><WandSparkles aria-hidden="true" /><h3>Your drafts are on their way.</h3><p>Choose a platform and generate three different angles.</p></div>
          ) : (
            <div className="draft-list" aria-live="polite">
              {posts.map((post, index) => {
                const check = checkPost(post.content, form, platform);
                const numbered = String(index + 1).padStart(2, "0");
                return (
                  <article className="draft-card" key={post.id}>
                    <div className="draft-card-heading">
                      <div className="draft-title-group">
                        <span className="draft-number">{numbered}</span>
                        <div><p className="draft-overline">VERSION {numbered}</p><h3>{post.style}</h3></div>
                      </div>
                      <button className="copy-button" type="button" onClick={() => void copyText(post.id, post.content)} aria-label={`Copy ${post.style} post`}>
                        {copied === post.id ? <ClipboardCheck aria-hidden="true" /> : <Clipboard aria-hidden="true" />}
                        {copied === post.id ? "Copied" : "Copy"}
                      </button>
                    </div>

                    <label className="editor-label" htmlFor={`editor-${post.id}`}>Edit this post</label>
                    <textarea
                      id={`editor-${post.id}`}
                      className="post-editor"
                      aria-label={`Edit ${post.style} post`}
                      value={post.content}
                      rows={Math.min(17, Math.max(9, post.content.split("\n").length + 1))}
                      onChange={(event) => updatePost(post.id, event.target.value)}
                      spellCheck
                    />

                    <div className="line-audit" aria-label="Word count by line">
                      <div className="line-audit-heading"><span>Line check</span><span>Words / 10</span></div>
                      {check.lines.map((line, lineIndex) => (
                        <div className={`line-audit-row${line.passed ? "" : " is-over-limit"}`} key={`${post.id}-${lineIndex}`}>
                          <span className="line-audit-text">{line.text}</span>
                          <span className="word-count-badge" aria-label={line.isHashtagLine ? "Hashtags excluded from word count" : `${line.words} words`}>{line.isHashtagLine ? "tags" : `${line.words} / 10`}</span>
                        </div>
                      ))}
                    </div>

                    <div className="checker-panel">
                      <div className={`score-pill${check.passed === check.total ? " score-perfect" : " score-incomplete"}`}>
                        {check.passed === check.total ? <Check aria-hidden="true" /> : <span className="score-dot" />}
                        <strong>{check.score}</strong>
                      </div>
                      <div className="checklist-grid">
                        {check.items.map((item) => (
                          <div className={`check-item${item.passed ? " check-passed" : " check-failed"}`} key={item.key}>
                            {item.passed ? <Check aria-hidden="true" /> : <span className="check-empty" aria-hidden="true" />}
                            <span>{item.label}</span>
                          </div>
                        ))}
                      </div>
                      <button className="trim-button" type="button" onClick={() => updatePost(post.id, autoTrimLongLines(post.content))}>
                        <WandSparkles aria-hidden="true" /> Auto-trim long lines
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
          {copied && copied !== "all" && <p className="sr-only" role="status">Post copied to clipboard.</p>}
        </section>
      </div>

      <footer className="page-footer">
        <span><span className="footer-mark">10·3·1</span> A small structure for a sharper post.</span>
        <span>Made for people with something useful to say.</span>
      </footer>
    </main>
  );
}
