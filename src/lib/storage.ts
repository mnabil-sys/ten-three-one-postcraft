import { SAMPLE_FORM_VALUES, type FormValues } from "./types";

const STORAGE_KEY = "10-3-1-post-writer.form.v1";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function loadFormValues(): FormValues {
  if (typeof window === "undefined") return { ...SAMPLE_FORM_VALUES };

  try {
    const serialized = window.localStorage.getItem(STORAGE_KEY);
    if (!serialized) return { ...SAMPLE_FORM_VALUES };

    const parsed: unknown = JSON.parse(serialized);
    if (!isRecord(parsed)) return { ...SAMPLE_FORM_VALUES };

    return {
      topic: typeof parsed["topic"] === "string" ? parsed["topic"] : SAMPLE_FORM_VALUES.topic,
      audience:
        typeof parsed["audience"] === "string" ? parsed["audience"] : SAMPLE_FORM_VALUES.audience,
      pain: typeof parsed["pain"] === "string" ? parsed["pain"] : SAMPLE_FORM_VALUES.pain,
      proof: typeof parsed["proof"] === "string" ? parsed["proof"] : SAMPLE_FORM_VALUES.proof,
      punchline:
        typeof parsed["punchline"] === "string"
          ? parsed["punchline"]
          : SAMPLE_FORM_VALUES.punchline,
      callToAction:
        typeof parsed["callToAction"] === "string"
          ? parsed["callToAction"]
          : SAMPLE_FORM_VALUES.callToAction,
    };
  } catch {
    return { ...SAMPLE_FORM_VALUES };
  }
}

export function saveFormValues(values: FormValues): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
  } catch {
    // Keep the writer usable if browser storage is disabled or full.
  }
}