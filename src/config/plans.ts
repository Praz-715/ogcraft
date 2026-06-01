// Access tiers & limits — lihat docs/CONCEPT.md §1.5 (Access Tiers) + PRD §9.
// Watermark = derived-from-plan saat render (CONCEPT.md #3): Guest & Free → ada, Pro → tidak.

import type { FormatKey } from "./formats";

// Template tier: minimal tier untuk memakai sebuah template.
export type TemplateTier = "basic" | "free" | "pro";

export const TIERS = {
  // Guest = pra-auth. 1x free create (cookie-gated, TIDAK dipersist ke DB).
  guest: {
    label: "Guest",
    maxDesigns: 1,
    canSave: false,
    templateAccess: ["basic"] as TemplateTier[],
    allowedFormats: ["og"] as FormatKey[], // OG saja
    hiRes: false,
    fontsFull: false,
    brandKits: 0,
    watermark: true,
    hostedUrl: false,
    apiRequestsPerMonth: 0,
  },
  free: {
    label: "Free",
    maxDesigns: 5, // block-create di angka ini (CONCEPT.md #5), JANGAN auto-hapus
    canSave: true,
    templateAccess: ["basic", "free"] as TemplateTier[],
    allowedFormats: "all" as const,
    hiRes: true,
    fontsFull: true,
    brandKits: 1,
    watermark: true,
    hostedUrl: true,
    apiRequestsPerMonth: 100,
  },
  pro: {
    label: "Pro",
    maxDesigns: Infinity,
    canSave: true,
    templateAccess: ["basic", "free", "pro"] as TemplateTier[],
    allowedFormats: "all" as const,
    hiRes: true,
    fontsFull: true,
    brandKits: Infinity,
    watermark: false,
    hostedUrl: true,
    apiRequestsPerMonth: 1000,
  },
  team: {
    label: "Team",
    maxDesigns: Infinity,
    canSave: true,
    templateAccess: ["basic", "free", "pro"] as TemplateTier[],
    allowedFormats: "all" as const,
    hiRes: true,
    fontsFull: true,
    brandKits: Infinity,
    watermark: false,
    hostedUrl: true,
    apiRequestsPerMonth: 5000,
  },
} as const;

export type TierKey = keyof typeof TIERS; // guest | free | pro | team
// Subscription.plan hanya untuk user terautentikasi (guest bukan plan).
export type PlanKey = Exclude<TierKey, "guest">; // free | pro | team
export const DEFAULT_PLAN: PlanKey = "free";
