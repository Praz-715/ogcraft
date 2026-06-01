// Drizzle schema — mencerminkan objek first-class di docs/CONCEPT.md §1.
// CATATAN: TIDAK ada tabel `renders` — hosted image = LIVE render (Keputusan #2),
// di-render on-demand dari Design + CDN cache, tidak dipersist.
// Format / Font / Plan / Category = value/enum, bukan tabel objek.

import { relations } from "drizzle-orm";
import {
  pgEnum,
  pgTable,
  text,
  integer,
  jsonb,
  timestamp,
  uuid,
  uniqueIndex,
} from "drizzle-orm/pg-core";

// ---- Enums ------------------------------------------------------------------
export const planEnum = pgEnum("plan", ["free", "pro", "team"]);
export const subStatusEnum = pgEnum("sub_status", [
  "free",
  "active",
  "past_due",
  "expired",
]);
export const gatewayEnum = pgEnum("gateway", ["lemonsqueezy", "xendit"]);
export const assetTypeEnum = pgEnum("asset_type", ["logo", "background"]);
export const templateTierEnum = pgEnum("template_tier", ["basic", "free", "pro"]);
export const apiKeyStatusEnum = pgEnum("api_key_status", ["active", "revoked"]);

// ---- User (di-sync dari Clerk via webhook) ----------------------------------
export const users = pgTable("users", {
  id: text("id").primaryKey(), // Clerk user id
  email: text("email").notNull(),
  name: text("name"),
  imageUrl: text("image_url"),
  // Cache plan untuk gating cepat (PRD §9: "users.plan"); sumber kebenaran = subscriptions.
  plan: planEnum("plan").notNull().default("free"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---- Template (system-owned, read-only) -------------------------------------
export const templates = pgTable("templates", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  category: text("category").notNull(), // SaaS/Blog/Podcast/... (value, bukan objek)
  tier: templateTierEnum("tier").notNull().default("basic"), // minimal tier (§1.5)
  thumbnailUrl: text("thumbnail_url"),
  formatLayouts: jsonb("format_layouts").notNull().default({}), // peta Format → layout-preset
  defaultStyle: jsonb("default_style").notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---- Asset (upload: logo/background) ----------------------------------------
export const assets = pgTable("assets", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerId: text("owner_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  type: assetTypeEnum("type").notNull(),
  url: text("url").notNull(), // Vercel Blob
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---- Brand Kit (Pro) --------------------------------------------------------
export const brandKits = pgTable("brand_kits", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerId: text("owner_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull().default("My Brand"),
  logoAssetId: uuid("logo_asset_id").references(() => assets.id, {
    onDelete: "set null",
  }),
  colors: jsonb("colors").notNull().default([]), // ≤5 hex
  fontRefs: jsonb("font_refs").notNull().default([]), // ≤3 referensi Google Font
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---- Design (objek inti, user-owned, format-agnostic) -----------------------
export const designs = pgTable("designs", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerId: text("owner_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  templateId: uuid("template_id").references(() => templates.id, {
    onDelete: "set null",
  }),
  title: text("title").notNull().default("Untitled"),
  content: jsonb("content").notNull().default({}), // title/subtitle/author/date/tag/...
  style: jsonb("style").notNull().default({}), // colors/fontRefs/alignment/background
  appliedBrandKitId: uuid("applied_brand_kit_id").references(() => brandKits.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---- Subscription (state penting buat billing hybrid Xendit) ----------------
export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  plan: planEnum("plan").notNull().default("free"),
  status: subStatusEnum("status").notNull().default("free"),
  gateway: gatewayEnum("gateway"), // lemonsqueezy (USD) | xendit (IDR)
  externalId: text("external_id"), // LS subscription id / Xendit reference
  currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }), // prepaid Xendit
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---- API Key (Pro feature, usage-tracked) -----------------------------------
export const apiKeys = pgTable(
  "api_keys",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerId: text("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull().default("Default"),
    keyHash: text("key_hash").notNull(), // simpan hash, bukan key mentah
    keyPrefix: text("key_prefix").notNull(), // utk display, mis. "ogc_live_ab12…"
    monthlyQuota: integer("monthly_quota").notNull().default(100),
    usageThisPeriod: integer("usage_this_period").notNull().default(0),
    periodResetAt: timestamp("period_reset_at", { withTimezone: true }).notNull(),
    status: apiKeyStatusEnum("status").notNull().default("active"),
    lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("api_keys_key_hash_idx").on(t.keyHash)],
);

// ---- Relations --------------------------------------------------------------
export const usersRelations = relations(users, ({ many, one }) => ({
  designs: many(designs),
  brandKits: many(brandKits),
  assets: many(assets),
  apiKeys: many(apiKeys),
  subscription: one(subscriptions),
}));

export const designsRelations = relations(designs, ({ one }) => ({
  owner: one(users, { fields: [designs.ownerId], references: [users.id] }),
  template: one(templates, {
    fields: [designs.templateId],
    references: [templates.id],
  }),
  brandKit: one(brandKits, {
    fields: [designs.appliedBrandKitId],
    references: [brandKits.id],
  }),
}));

export const brandKitsRelations = relations(brandKits, ({ one, many }) => ({
  owner: one(users, { fields: [brandKits.ownerId], references: [users.id] }),
  logo: one(assets, {
    fields: [brandKits.logoAssetId],
    references: [assets.id],
  }),
  designs: many(designs),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  user: one(users, { fields: [subscriptions.userId], references: [users.id] }),
}));

// ---- Inferred types ---------------------------------------------------------
export type User = typeof users.$inferSelect;
export type Template = typeof templates.$inferSelect;
export type Design = typeof designs.$inferSelect;
export type BrandKit = typeof brandKits.$inferSelect;
export type Asset = typeof assets.$inferSelect;
export type Subscription = typeof subscriptions.$inferSelect;
export type ApiKey = typeof apiKeys.$inferSelect;
