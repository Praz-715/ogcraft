# 🗂️ OGCraft — Folder Structure (target)

Monolith Next.js 16 (App Router, src/). Layered: **route handler tipis → `lib/services` (logika domain) → `lib/db` (Drizzle)**. Acuan objek/vocabulary: [`CONCEPT.md`](./CONCEPT.md). Acuan produk: [`../PRD.md`](../PRD.md).

```
og-craft/
├── messages/                 # ✅ i18n strings — en.json, id.json (next-intl)
├── src/
│   ├── proxy.ts              # ✅ next-intl locale detect + redirect (Next 16: dulu middleware.ts; TODO: geo-IP, Clerk)
│   ├── i18n/                 # ✅ routing.ts · navigation.ts · request.ts
│   ├── config/               # ✅ value/enum dari CONCEPT.md — formats.ts, plans.ts
│   ├── app/
│   │   ├── [locale]/         # ✅ /en/* dan /id/*
│   │   │   ├── layout.tsx    #   <html lang> + NextIntlClientProvider
│   │   │   ├── page.tsx      #   Landing (PRD §10)
│   │   │   ├── editor/       #   ⏳ Visual editor (Phase 2)
│   │   │   ├── templates/    #   ⏳ Template gallery
│   │   │   ├── dashboard/    #   ⏳ designs · api · brand (auth)
│   │   │   └── pricing/      #   ⏳ USD/IDR pricing
│   │   └── api/              #   ⏳ route handlers (backend monolith)
│   │       ├── og/[designId]/[format]/  # Render LIVE (CONCEPT.md #2)
│   │       ├── v1/generate/  #   REST API (PRD §7.6)
│   │       └── webhooks/
│   │           ├── lemonsqueezy/   # USD (PRD §9)
│   │           └── xendit/         # IDR (PRD §9)
│   ├── lib/
│   │   ├── db/               #   ⏳ Drizzle schema + Neon client
│   │   ├── services/         #   ⏳ logika domain per objek (Design, BrandKit, Render, Subscription...)
│   │   └── payments/         #   ⏳ lemonsqueezy.ts + xendit.ts (billing hybrid)
│   └── components/           #   ⏳ shadcn/ui + komponen produk
└── docs/                     # PRD.md · CONCEPT.md · STRUCTURE.md
```

✅ = sudah ada (scaffold Step 3) · ⏳ = menyusul per fase PRD §14.

**Aturan main:** objek, nama, dan state mengikuti `CONCEPT.md`. Skema Drizzle di `lib/db` harus mencerminkan objek first-class di CONCEPT.md §1 (User, Design, Template, Render, BrandKit, Asset, Subscription, ApiKey) — Format/Font/Plan/Category sebagai value/enum, bukan tabel objek (kecuali nanti ada Format custom).
