// Format = VALUE/ENUM (bukan objek) — lihat docs/CONCEPT.md §1.
// Satu Design (format-agnostic) di-render ke salah satu Format ini.
// Dimensi standar; bisa ditambah Format custom (Pro) di kemudian hari.

export const FORMATS = {
  og: { label: "Open Graph", width: 1200, height: 630 },
  twitter: { label: "Twitter / X Card", width: 1200, height: 675 },
  linkedin: { label: "LinkedIn Post", width: 1200, height: 627 },
  linkedinBanner: { label: "LinkedIn Banner", width: 1584, height: 396 },
} as const;

export type FormatKey = keyof typeof FORMATS;
export const DEFAULT_FORMAT: FormatKey = "og";
export const FORMAT_KEYS = Object.keys(FORMATS) as FormatKey[];
