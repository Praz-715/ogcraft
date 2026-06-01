# 🗂️ OGCraft — Folder Structure (target)

Monolith Next.js 16 (App Router, src/). Layered: **route handler tipis → `lib/services` (logika domain) → `lib/db` (Drizzle)**. Acuan objek/vocabulary: [`CONCEPT.md`](./CONCEPT.md). Acuan produk: [`../PRD.md`](../PRD.md).

```
og-craft/
├── messages/                 # ✅ i18n strings — en.json, id.json (next-intl)
├── src/
│   ├── proxy.ts              # ✅ Clerk + next-intl (protect /dashboard; TODO: geo-IP)
│   ├── i18n/                 # ✅ routing.ts · navigation.ts · request.ts
│   ├── config/               # ✅ value/enum dari CONCEPT.md — formats.ts, plans.ts
│   ├── app/
│   │   ├── [locale]/         # ✅ /en/* dan /id/*
│   │   │   ├── layout.tsx    # ✅ <html lang> + ClerkProvider + NextIntlClientProvider
│   │   │   ├── page.tsx      # ✅ Landing (PRD §10)
│   │   │   ├── sign-in/      # ✅ Clerk <SignIn/> (catch-all, locale-aware)
│   │   │   ├── sign-up/      # ✅ Clerk <SignUp/>
│   │   │   ├── dashboard/    # ✅ protected; ensureUser sync (designs/api/brand nyusul)
│   │   │   ├── editor/       #   ⏳ Visual editor (Phase 2)
│   │   │   ├── templates/    #   ⏳ Template gallery
│   │   │   └── pricing/      #   ⏳ USD/IDR pricing
│   │   └── api/              #   ⏳ route handlers (backend monolith)
│   │       ├── og/[designId]/[format]/  # Render LIVE (CONCEPT.md #2)
│   │       ├── v1/generate/  #   REST API (PRD §7.6)
│   │       └── webhooks/
│   │           ├── clerk/          # ⏳ sync user penuh (CLERK_WEBHOOK_SIGNING_SECRET)
│   │           ├── lemonsqueezy/   # USD (PRD §9)
│   │           └── xendit/         # IDR (PRD §9)
│   ├── lib/
│   │   ├── db/               # ✅ Drizzle schema + Neon client (7 tabel, migrated)
│   │   ├── auth/             # ✅ ensure-user.ts (upsert Clerk user → users)
│   │   ├── services/         #   ⏳ logika domain per objek (Design, BrandKit, Subscription...)
│   │   └── payments/         #   ⏳ lemonsqueezy.ts + xendit.ts (billing hybrid)
│   └── components/
│       └── ui/               # ✅ shadcn/ui (Base UI) — button.tsx; tambah sesuai kebutuhan
└── docs/                     # PRD.md · CONCEPT.md · STRUCTURE.md
```

✅ = sudah ada · ⏳ = menyusul per fase PRD §14.

**Aturan main:** objek, nama, dan state mengikuti `CONCEPT.md`. Skema Drizzle di `lib/db` harus mencerminkan objek first-class di CONCEPT.md §1 (User, Design, Template, Render, BrandKit, Asset, Subscription, ApiKey) — Format/Font/Plan/Category sebagai value/enum, bukan tabel objek (kecuali nanti ada Format custom).
