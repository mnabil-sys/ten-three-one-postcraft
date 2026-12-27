export const PLATFORMS = ["LinkedIn", "Instagram", "Facebook"] as const;

export type Platform = (typeof PLATFORMS)[number];

export interface FormValues {
  topic: string;
  audience: string;
  pain: string;
  proof: string;
  punchline: string;
  callToAction: string;
}

export const SAMPLE_FORM_VALUES: FormValues = {
  topic: "Client onboarding",
  audience: "independent consultants",
  pain: "I kept repeating the same welcome calls",
  proof: "One client asked the same setup question three times in a week",
  punchline: "Clarity scales.",
  callToAction: "Comment 'START' to get the checklist",
};

export interface GenerationInputs extends FormValues {
  variation?: number;
}

export interface GeneratedPost {
  id: string;
  style: string;
  content: string;
}

export interface LineCheck {
  text: string;
  words: number;
  passed: boolean;
  isHashtagLine: boolean;
}

export interface CheckItem {
  key: string;
  label: string;
  passed: boolean;
}

export interface PostCheck {
  items: CheckItem[];
  lines: LineCheck[];
  passed: number;
  total: number;
  score: string;
}