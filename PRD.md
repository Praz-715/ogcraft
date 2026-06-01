# 📄 PRD — OGCraft: Open Graph Image Generator SaaS
**Version:** 1.2 | **Status:** Draft for Review | **Updated:** June 2026

---

## 1. Overview

**Product Name:** OGCraft
**Tagline (Global):** *"Beautiful OG images in seconds."*
**Tagline (Indonesia):** *"Buat gambar OG yang keren dalam hitungan detik."*
**Markets:** 🌍 Global (English, USD) + 🇮🇩 Indonesia (Bahasa Indonesia, IDR)

---

## 2. Dual-Market Strategy

OGCraft targets two markets simultaneously with a single codebase:

| Dimension | Global Market | Indonesia Market |
|-----------|--------------|-----------------|
| Language | English | Bahasa Indonesia |
| Currency | USD | IDR (Rupiah) |
| Payment | Lemon Squeezy (Merchant of Record) | Xendit (payment gateway) |
| Payment Methods | Card, PayPal | QRIS, e-wallet (OVO/DANA/ShopeePay/GoPay), VA (BCA/Mandiri/BNI/BRI), retail (Alfamart/Indomaret) |
| Support | Email + Docs | Email + Docs |
| SEO Focus | "og image generator" | "generator gambar OG gratis" |
| Pricing | $9/mo Pro | Rp 49.000/mo Pro |

**Auto-Detection Logic:**
- Browser locale = `id` OR IP geolocation = Indonesia → Bahasa + IDR + Xendit
- Everything else → English + USD + Lemon Squeezy
- User can manually switch via language toggle in navbar

---

## 3. Problem Statement

- Free tools exist (myogimage, og.new, ogimagemaker) but are shallow: 4-8 templates, no font picker, no brand kit
- Paid tools start at $29-$49/mo — too expensive for solo creators, especially in Indonesia
- Zero tools offer proper font customization at free tier
- No tool serves the Indonesian market specifically (Bahasa UI, local payments)
- **Gap:** Mid-tier visual editor with 30+ quality templates, font picker, brand kit, and simple API at $9/mo globally or Rp 49.000/mo for Indonesia

---

## 4. Solution

Visual OG image editor with:
- **30+ premium templates** (vs 4-8 from competitors)
- **Google Fonts integration** — biggest gap in free tools
- **Brand Kit** — save logo, colors, fonts once, apply forever
- **Multi-format:** OG 1200x630 / Twitter Card / LinkedIn / LinkedIn Banner
- **REST API** with free tier (100 req/month)
- **Dual-market:** Full Bahasa Indonesia UI + IDR pricing + Lemon Squeezy (USD) / Xendit (IDR) payments
- **Freemium:** Free tier actually useful, Pro tier clearly worth it

---

## 5. Tech Stack

```
Frontend       Next.js 16 (App Router, RSC, Turbopack default)
UI Library     shadcn/ui + Tailwind CSS v4
i18n           next-intl (locale routing: /en/*, /id/*)
Hosting        Vercel (free tier)
Database       Neon PostgreSQL (free 0.5GB)
ORM            Drizzle ORM
Auth           Clerk (free 10k MAU, supports social + email)
Payment (USD)  Lemon Squeezy — Merchant of Record (handles global tax/VAT, recurring native)
Payment (IDR)  Xendit — payment gateway (QRIS, e-wallets, VA, convenience stores)
Email          Resend (3k/month free)
Image Engine   @vercel/og + Satori (server-side JSX → PNG at Edge)
File Storage   Vercel Blob (1GB free)
Cron Jobs      Vercel Cron
Analytics      Vercel Analytics + Umami (self-hosted)
Fonts          Google Fonts API (free)
AI (Phase 2)   Groq API (AI title suggestions)
```

**Key Technical Decision — Satori/Edge Rendering:**
`@vercel/og` renders JSX → PNG at Vercel Edge Functions. Benefits:
- Server-side quality (sharper than canvas-based tools)
- Natively becomes a REST API endpoint
- Free on Vercel's free tier
- Supports custom fonts, emoji, flexbox

---

## 6. i18n Architecture

Using `next-intl` with locale-based routing:

```
src/
├── messages/
│   ├── en.json        # English strings
│   └── id.json        # Bahasa Indonesia strings
├── app/
│   └── [locale]/      # /en/ and /id/ routes
│       ├── page.tsx   # Landing page
│       ├── editor/
│       ├── dashboard/
│       └── pricing/
└── middleware.ts       # Locale detection + redirect
```

**Locale Detection Order:**
1. Cookie `NEXT_LOCALE` (user preference)
2. `Accept-Language` header
3. Vercel geo IP (Indonesia → /id/)
4. Default: /en/

---

## 7. Core Features (MVP v1.0)

### 7.1 Template Library
- 10 templates at launch (30+ roadmap)
- Categories: SaaS, Blog, Podcast, Newsletter, Personal
- Each template: thumbnail, name, category tag
- Filter by category

### 7.2 Visual Editor
Real-time preview. All controls:
- **Content:** Title, Subtitle, Author name, Author avatar URL, Date, Tag, Site name/logo
- **Logo:** Upload PNG/SVG/JPG
- **Background:** Solid color | Gradient (20+ presets) | Image upload
- **Typography:** Google Fonts picker (20 curated fonts)
- **Colors:** Primary, secondary, accent (color picker)
- **Text alignment:** left / center / right
- **Format switcher:** OG 1200x630 / Twitter Card / LinkedIn

### 7.3 Export
- Download PNG (no login required!)
- Copy hosted URL (login required)
- Copy `<meta>` tag HTML snippet

### 7.4 Save & Dashboard
- Auto-save on edit
- Free: max 5 saved designs
- Pro: unlimited
- Duplicate, rename, delete designs

### 7.5 Brand Kit (Pro)
- Save: logo URL, up to 5 brand colors, up to 3 fonts
- Apply to any template in 1 click
- Support multiple brand kits

### 7.6 REST API
```
POST /api/v1/generate
Authorization: Bearer {api_key}
{
  "template": "saas-clean",
  "title": "My Product Launch",
  "subtitle": "The fastest way to ship",
  "logo_url": "https://example.com/logo.png",
  "background": "#0f172a"
}
→ { "url": "https://ogcraft.app/api/og/abc123.png", "expires_at": null }
```
- Free: 100 requests/month
- Pro: 1,000 requests/month

---

## 8. User Flows

### Guest (no auth)
```
Landing → "Create Free" → Editor opens (default template)
→ Edit content → Download PNG ✅ (NO LOGIN NEEDED)
→ Nudge: "Sign up to save designs & remove watermark"
```

### Free User
```
Sign Up (Clerk: Google/GitHub/Email) → Dashboard
→ Browse templates → Edit in Visual Editor
→ Save (up to 5) → Download / Copy URL
→ API key in dashboard (100 req/month)
```

### Pro Upgrade
```
Trigger: hit 5 design limit / "Remove Watermark" / API limit
→ Upgrade modal → Pricing page
  IF locale=id → Xendit checkout/invoice (IDR)
  ELSE → Lemon Squeezy checkout (USD)
→ Redirect back: Pro unlocked
```

---

## 9. Pricing

### Global (USD)

| Tier | Price | Designs | API | Brand Kit | Watermark |
|------|-------|---------|-----|-----------|-----------|
| **Free** | $0/mo | 5 | 100 req/mo | 1 basic | Yes (removable Pro) |
| **Pro** | $9/mo or $79/yr | Unlimited | 1,000 req/mo | Unlimited | No |
| **Team** | $24/mo or $199/yr | Unlimited | 5,000 req/mo | Unlimited + shared | No |

### Indonesia (IDR)

| Tier | Harga | Desain | API | Brand Kit | Watermark |
|------|-------|--------|-----|-----------|-----------|
| **Gratis** | Rp 0/bulan | 5 | 100 req/bulan | 1 basic | Ya (hilang di Pro) |
| **Pro** | Rp 49.000/bulan atau Rp 399.000/tahun | Unlimited | 1.000 req/bulan | Unlimited | Tidak |
| **Team** | Rp 129.000/bulan atau Rp 999.000/tahun | Unlimited | 5.000 req/bulan | Unlimited + shared | Tidak |

*Note: Rp 49.000/bulan ≈ $3/month at 1 USD = 16.500 IDR — significantly lower to match Indonesian purchasing power parity*

### Dual Payment Architecture
```
User clicks "Upgrade"
  ├─ locale === 'id'
  │   └─ Xendit Invoice / Checkout (IDR)
  │       Payment methods: QRIS, GoPay, OVO, Dana, ShopeePay,
  │       BCA VA, Mandiri VA, BNI VA, BRI VA,
  │       Indomaret, Alfamart
  │       Webhook → /api/webhooks/xendit
  └─ locale !== 'id'
      └─ Lemon Squeezy Checkout (USD)
          Payment methods: Card, PayPal
          Webhook → /api/webhooks/lemonsqueezy
```

Both webhooks update the same `users.plan` field in Neon DB.

> ⚠️ **Billing-model difference (Lemon Squeezy vs Xendit) — diverifikasi via deep-research, sumber dokumentasi resmi (2025–2026):**
> - **Lemon Squeezy (USD)** = Merchant of Record dengan **native recurring** — auto-charge tiap bulan, urus invoice + tax/VAT global otomatis. Untuk produk subscription HANYA support kartu/Apple Pay/Google Pay/PayPal — **tidak ada metode lokal Indonesia** (justru ini alasan kita butuh Xendit untuk IDR).
> - **Xendit (IDR)** = payment gateway (**BUKAN** MoR). Punya produk **Subscriptions native**, TAPI auto-recurring hanya jalan di channel **Merchant-Initiated Transaction (MIT)**:
>   - ✅ **Bisa auto-charge:** e-wallet (GoPay/OVO/Dana), direct debit (BRI), kartu — user link sekali (tokenisasi), charge berikutnya otomatis.
>   - ❌ **One-time only (TIDAK bisa auto-charge):** QRIS & Virtual Account.
> - **Strategi billing Pro Indonesia = HYBRID:**
>   1. **Auto-recurring** untuk user yang link e-wallet/kartu/direct-debit → Xendit Subscriptions (charge otomatis tiap periode). Biaya platform **Rp 2.500/active plan/bulan** + fee transaksi.
>   2. **Prepaid period + reminder** untuk user QRIS/VA → bayar di muka via Xendit Invoice, plan aktif sampai `current_period_end`, Vercel Cron auto-downgrade + email/WA reminder H-3. (QRIS fee 0,7% ≈ Rp 343 di Rp 49.000 → termurah untuk ticket kecil.)
> - **Legal/pajak:** Xendit bukan MoR → kewajiban PPN & faktur ke end-customer ada di sisi bisnis. Akun live Xendit **wajib badan usaha Indonesia**; jalur termurah solo dev = daftar **Perseroan Perorangan** (ptp.ahu.go.id), bukan harus PT. Beda fundamental dari Lemon Squeezy yang nanggung pajak global.
> - ⚠️ Status MIT **ShopeePay ambigu** di docs — verifikasi tabel channel terbaru sebelum andalin auto-recurring lewat ShopeePay.

---

## 10. Page Routes

```
/                        → redirect to /en or /id (auto-detect)
/[locale]/               Landing page
/[locale]/editor         Editor (guest-friendly)
/[locale]/editor/[id]    Edit saved design
/[locale]/templates      Template gallery
/[locale]/dashboard      User dashboard (auth required)
/[locale]/dashboard/designs   Saved designs
/[locale]/dashboard/api       API key + usage
/[locale]/dashboard/brand     Brand kit manager
/[locale]/pricing        Pricing page (shows USD or IDR)
/[locale]/blog           SEO content hub
/[locale]/docs           API documentation
/api/og/[id]             Hosted image URL
/api/v1/generate         REST API
/api/webhooks/lemonsqueezy   Payment webhook (USD / global)
/api/webhooks/xendit         Payment webhook (IDR / Indonesia)
```

---

## 11. SEO Strategy

### Global (English)
- "og image generator" (primary)
- "open graph image maker free"
- "twitter card image generator"
- "og image template"
- "open graph image size guide"

### Indonesia (Bahasa)
- "generator gambar OG gratis"
- "cara membuat OG image"
- "open graph image Indonesia"
- "gambar open graph keren"
- "tool bikin OG image"

### Blog Content Plan

**English:**
- "What is Open Graph? Complete Guide 2025"
- "Best OG Image Sizes in 2025"
- "How to Add OG Images to Next.js"
- "How to Add OG Images to WordPress"

**Bahasa Indonesia:**
- "Apa itu Open Graph dan Kenapa Penting?"
- "Cara Membuat OG Image yang Menarik"
- "Ukuran OG Image yang Benar untuk 2025"
- "Tutorial: Pasang Open Graph di Website Kamu"

**Template SEO pages:**
- /[locale]/templates/saas-og-image
- /[locale]/templates/blog-og-image
- /[locale]/templates/podcast-cover

---

## 12. Customer Support

| Channel | Global | Indonesia |
|---------|--------|-----------|
| Primary | Email (support@ogcraft.app) | WhatsApp Business |
| Secondary | Docs / FAQ | Email |
| Response time | 24-48 hours | 4-8 hours (business hours WIB) |
| Language | English | Bahasa Indonesia |

WhatsApp Business number will be dedicated for Indonesian users with auto-reply in Bahasa Indonesia.

---

## 13. MVP Scope

### In Scope (v1.0)
- Landing page (EN + ID)
- Visual editor (10 templates)
- Download PNG without login
- Clerk auth
- Save up to 5 designs (free)
- Google Fonts (20 fonts)
- Dashboard
- Pricing page with USD + IDR
- Lemon Squeezy (USD) + Xendit (IDR) payment
- Basic REST API
- Vercel Blob hosted images

### Out of Scope (v1.1+)
- Team features
- AI text suggestions (Groq)
- Instagram Story format
- Template marketplace
- CSV bulk generation
- Zapier/Make integration
- Native mobile app

---

## 14. Implementation Phases

**Phase 1 — Foundation (Days 1-5)**
- Next.js 15 + shadcn/ui + Tailwind v4
- next-intl i18n setup
- Clerk auth
- Neon + Drizzle schema

**Phase 2 — Core Editor (Days 6-12)**
- Visual editor UI
- 10 Satori templates
- Real-time preview
- All controls (font, color, logo, BG)
- Download PNG

**Phase 3 — Save + Auth (Days 13-16)**
- Dashboard
- Save/load designs
- Vercel Blob storage
- Hosted image URL

**Phase 4 — Payments (Days 17-20)**
- Lemon Squeezy (USD) — native recurring
- Xendit (IDR) — prepaid period + Cron downgrade + renewal reminder
- Watermark logic
- Pro feature gates
- API + key management

**Phase 5 — Launch (Days 21-25)**
- Landing page polish (EN + ID)
- SEO + sitemap
- Blog setup
- Vercel deploy + domain
- ProductHunt launch (EN)
- Twitter/X Indonesia launch (ID)

---

## 15. Revenue Projections

### Global (USD)
| Month | MAU | Pro Conv. (3%) | MRR |
|-------|-----|---------------|-----|
| 1 | 300 | 5 | $45 |
| 3 | 2,000 | 50 | $450 |
| 6 | 6,000 | 100 | $900 |
| 12 | 15,000 | 200+ | $2,000+ |

### Indonesia (IDR)
| Month | MAU | Pro Conv. (3%) | MRR (IDR) | MRR (USD equiv.) |
|-------|-----|---------------|-----------|-----------------|
| 1 | 200 | 5 | Rp 245.000 | ~$15 |
| 3 | 1,500 | 35 | Rp 1.715.000 | ~$104 |
| 6 | 4,000 | 80 | Rp 3.920.000 | ~$238 |
| 12 | 10,000 | 180 | Rp 8.820.000 | ~$535 |

### Combined Target
- **Month 6:** ~$1,138 MRR combined
- **Month 12:** $2,500+ MRR combined

---

## 16. Competitive Positioning

| Feature | OGCraft | myogimage | ogimagemaker | OpenGraph.xyz | Bannerbear |
|---------|---------|-----------|--------------|---------------|------------|
| Templates | 10-30+ | 8 | 4 | AI-gen | Custom |
| Font picker | YES | NO | NO | NO | YES |
| Brand Kit | Pro | NO | NO | NO | $49+ |
| API (free tier) | YES | NO | NO | NO | NO |
| Multi-format | YES | Partial | NO | NO | YES |
| Indonesia (IDR) | YES | NO | NO | NO | NO |
| Bahasa UI | YES | NO | NO | NO | NO |
| Price (Pro) | $9/mo | Free | Free | $29/mo | $49+/mo |

**Win formula:** Better templates than free tools. Fraction of the price of paid tools. First to serve Indonesia market properly.

---

## 17. Technical Risks & Mitigations

Diurutkan dari yang paling berisiko. Ini hal-hal yang gampang disepelekan di PRD tapi makan waktu/biaya paling besar.

| # | Risk | Severity | Mitigasi |
|---|------|----------|----------|
| 1 | **Editor preview ≠ output Satori.** Preview real-time di browser pakai HTML/CSS biasa, tapi hasil download di-render Satori (subset CSS terbatas: no CSS grid penuh, flexbox-only, sebagian properti font/positioning beda). Kalau gak match, user kecewa karena "yang gua liat beda sama yang ke-download". | 🔴 Tinggi | **Satu mesin render.** Jadikan endpoint `@vercel/og` sebagai source of truth, preview-nya `<img>` dari endpoint itu (debounced), ATAU jalanin Satori di browser via WASM. Jangan re-implement layout pakai CSS biasa. |
| 2 | **Xendit bukan MoR + recurring terbatas channel.** Auto-recurring HANYA di e-wallet/kartu/direct-debit (MIT); **QRIS & VA one-time**. Kewajiban PPN/faktur ke end-customer di sisi bisnis; akun live wajib badan usaha Indonesia. | 🔴 Tinggi | **Hybrid billing**: Xendit Subscriptions (auto) untuk e-wallet/kartu + prepaid period + Cron downgrade + reminder untuk QRIS/VA (lihat §9). Daftar **Perseroan Perorangan** (jalur termurah, bukan harus PT). |
| 3 | **Font loading di Edge.** Tiap Google Font harus di-fetch sebagai `ArrayBuffer` saat render Satori. 20 font = beban fetch/caching + nambah cold-start & ukuran response. | 🟡 Sedang | Subset font (cuma weight yang dipakai), cache agresif di Edge/Blob, lazy-load per request. Batasi 20 font kurasi, bukan seluruh katalog Google Fonts. |
| 4 | **Limit free tier.** Vercel Blob 1GB, Neon 0.5GB, kuota Edge function. API gratis (100 req/bln/user) + gambar ter-host bisa cepat penuh kalau viral. | 🟡 Sedang | Expiry/cleanup gambar guest, dedup hash, monitoring kuota, siapin jalur upgrade plan. Hosted URL hanya untuk user login (sesuai PRD). |
| 5 | **Timeline 25 hari solo dev** agresif, terutama Phase 2 (editor + 10 template Satori) karena risiko #1. | 🟡 Sedang | Prioritas: 1 editor inti + 3 template dulu (vertical slice end-to-end), sisanya nyusul. Payment & dashboard relatif standar. |
| 6 | **Konsistensi i18n (next-intl).** Dua locale (`/en`, `/id`) + dua mata uang + dua provider bayar harus konsisten di seluruh flow & SEO. | 🟢 Rendah | Single source of truth `messages/{en,id}.json`, deteksi locale terpusat di `middleware.ts`, formatting currency lewat util terpisah. |

**Catatan deploy Vercel:** semua di PRD ini Vercel-native (Next 15, @vercel/og Edge, Blob, Cron, Analytics) — deploy aman. Yang perlu diperhatiin cuma env vars (Clerk, Neon, Lemon Squeezy, **Xendit**, Resend) dan webhook URL Xendit yang harus didaftarin di dashboard Xendit ke `/api/webhooks/xendit`.

---

*PRD v1.2 — OGCraft — Updated: June 2026*
*Working title "OGCraft" — final name TBD*
*Next: Approve PRD → Technical implementation begins*
