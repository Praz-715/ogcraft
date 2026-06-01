# 🧩 OGCraft — Conceptual Model (Source of Truth)

**Status:** Locked v1 | **Updated:** June 2026 | **Layer:** Conceptual model (objects, relationships, states, vocabulary)

> ⚠️ **Dokumen ini adalah sumber kebenaran konsep produk.** Semua implementasi kode (skema Drizzle, route, nama variabel, UI copy, API field) WAJIB mengikuti objek, relasi, state, dan vocabulary di sini. Kalau kode dan dokumen ini bertentangan, dokumen ini menang — atau dokumen ini diperbarui dulu lewat diskusi, baru kode menyusul.

Turunan dari `PRD.md`. Dibuat pakai framework *Layers of Product Design* (layer conceptual-model).

---

## 0. Decision Log (terkunci)

| # | Keputusan | Pilihan final | Konsekuensi utama |
|---|-----------|---------------|-------------------|
| 1 | Design ↔ Format | **(B) Format-agnostic.** Satu Design menyimpan konten+style, di-render ke banyak Format. Download = user memilih Format mana yang diunduh (tidak semua sekaligus). | Template menyimpan **layout-preset per Format**. Editor preview harus adaptif lintas dimensi. |
| 2 | Hosted image | **Live render.** `/api/og/[designId]/[format].png` me-render state Design terkini; edit → cache invalidate → URL ikut berubah. | Hanya Design tersimpan (login) yang punya hosted URL. **Guest = Download only.** Tidak ada hard-expiry; render-on-demand + CDN cache (hemat Blob). |
| 3 | Watermark | **Derived-from-plan** saat render-time. Tidak disimpan di Design. | **Guest & Free → watermark, Pro → tanpa.** Downgrade → gambar ter-embed kembali berwatermark (intended, insentif retensi Pro). |
| 4 | Delete Design | **Hard delete + dialog konfirmasi** (tanpa trash/undo untuk MVP). | Dialog WAJIB memperingatkan: URL yang sudah di-embed akan rusak (akibat live render). |
| 5 | Free design limit (5) | **Block create** di angka 5; **tidak pernah auto-hapus** data user. | Saat limit: prompt "hapus satu / upgrade Pro". |
| 6 | Arsitektur | **Monolith Next.js** (fullstack, satu codebase, satu deploy Vercel). | Internal tetap layered: route handler tipis → `lib/services` → `lib/db` (Drizzle). |
| 7 | Gating & tier | **Guest = 1x free create** (cookie-based) → create ke-2 dst WAJIB login Clerk. 3 tier: Guest / Free / Pro. Watermark hilang HANYA di Pro (Keputusan #3). | Template butuh field `tier`; akses Format & brand-kit dibatasi per tier. Lihat §1.5. Inspirasi: ogimagemaker.com, myogimage.com. |

---

## 1. Object Inventory

Disiplin *real objects only*: objek sejati = **instanceable + structured + useful**. Sisanya value/enum/atribut.

### Objek first-class
| Objek | Owner | Deskripsi (1 kalimat, sudut pandang user) |
|---|---|---|
| **Template** | System | Titik awal siap-pakai: layout + style default + konten placeholder, dengan **layout-preset per Format**. Read-only bagi user. |
| **Design** | User | Karya user yang bisa diedit, dibuat dari sebuah Template; menyimpan konten + style **format-agnostic**. Objek inti. |
| **Render** | Derived | Gambar PNG ter-host hasil me-render sebuah Design pada satu Format tertentu (live). Diakses lewat URL. |
| **Brand Kit** | User (Pro) | Set brand reusable: logo + sampai 5 warna + sampai 3 font, diterapkan ke Design dalam 1 klik. |
| **Asset** | User | Berkas gambar yang diunggah (logo / background). Persisten bila dipakai ulang (mis. logo Brand Kit); upload guest one-off bersifat transient. |
| **Subscription** | User | Status langganan user; punya state (lihat §4). Penting untuk model prepaid Indonesia (Xendit). |
| **API Key** | User | Kredensial REST API dengan kuota/usage; bisa di-revoke. |

### BUKAN objek (value / enum / atribut)
| Noun | Status | Catatan |
|---|---|---|
| **Format** | Value/enum | OG 1200×630, Twitter Card, LinkedIn, LinkedIn Banner. Instance dari preset dimensi — bukan objek. |
| **Font** | Reference value | Referensi ke Google Font (family + weight). 20 font kurasi. |
| **Plan** | Enum | Free / Pro / Team — atribut dari Subscription. |
| **Category** | Value | SaaS / Blog / Podcast / Newsletter / Personal — atribut dari Template. |
| **Watermark** | Derived | Dihitung dari Plan saat render (Keputusan #3). |

---

## 1.5 Access Tiers (Guest / Free / Pro)

Model gating ala ogimagemaker / myogimage. "Setelah login lebih bagus" diwujudkan lewat unlock bertahap; watermark tetap jadi umpan Pro.

| Kapabilitas | 🆓 Guest (1x) | 🔐 Free (login) | 💎 Pro |
|---|---|---|---|
| Create design | **1x** (cookie-gate) | 5 design | unlimited |
| Save ke akun | ❌ | ✅ (max 5) | ✅ unlimited |
| Template | basic only | lebih banyak | **+ premium** |
| Format | OG saja | **semua format** | semua format |
| Resolusi ekspor | standar | **hi-res** | hi-res |
| Font picker | terbatas | **20 font penuh** | penuh |
| Brand Kit | ❌ | 1 basic | **unlimited** |
| Watermark | **ada** | **ada** (removable) | **HILANG** |
| Hosted URL (live render) | ❌ | ✅ | ✅ |
| API | ❌ | 100/bln | 1.000/bln |

- **Guest gate** = cookie/localStorage counter (1 free create). Gameable (hapus cookie) — diterima, sama seperti kompetitor. Bukan tabel DB.
- **Template.tier** ∈ `basic | free | pro` menentukan minimal tier untuk memakai sebuah template.
- Guest yang sudah pakai 1x → CTA "Login untuk lanjut" (Clerk).

---

## 2. Relational Map

```mermaid
erDiagram
    USER ||--o{ DESIGN : owns
    USER ||--o{ BRANDKIT : owns
    USER ||--o| SUBSCRIPTION : has
    USER ||--o{ APIKEY : has
    USER ||--o{ ASSET : uploads
    TEMPLATE ||--o{ DESIGN : "is basis for"
    DESIGN }o--o| BRANDKIT : "styled by (applied)"
    DESIGN ||--o{ RENDER : produces
    DESIGN }o--o{ ASSET : uses
    BRANDKIT ||--o{ ASSET : "includes logo"
    APIKEY ||--o{ RENDER : "generates via API"
```

- `FORMAT`, `FONT`, `PLAN`, `CATEGORY` sengaja tidak masuk sebagai entitas (value/enum, ditempel sebagai atribut).
- **API Key → Render langsung (bypass Design):** API user mengirim params → mendapat Render, tanpa pernah menyentuh Design. Inilah alasan Render dimodelkan terpisah dari Design.

---

## 3. Per-object shape (atribut & relasi inti)

**Template** — `id`, `name`, `category` (value), `thumbnailUrl`, `formatLayouts` (peta Format → layout-preset), `defaultStyle`. Relasi: basis-of many Design.

**Design** — `id`, `ownerId` (→ User), `templateId` (→ Template, role "based on"), `content` (title, subtitle, author, date, tag, siteName…), `style` (colors, font refs, alignment, background: solid|gradient|image), `appliedBrandKitId?` (→ Brand Kit). **Format-agnostic** (tidak menyimpan satu Format tetap). State: lihat §4.

**Render** — `designId` (→ Design), `format` (value), URL `/api/og/[designId]/[format].png`. Tidak disimpan permanen (live render + CDN cache). Watermark dihitung dari Plan owner saat render.

**Brand Kit** — `id`, `ownerId`, `logoAssetId?` (→ Asset), `colors[]` (≤5), `fontRefs[]` (≤3). Relasi: applied-to many Design.

**Asset** — `id`, `ownerId`, `type` (logo|background), `url` (Vercel Blob). Direferensikan oleh Brand Kit dan/atau Design.

**Subscription** — `id`, `userId`, `plan` (enum), `status` (state §4), `gateway` (lemonsqueezy|xendit), `currentPeriodEnd`. 

**API Key** — `id`, `ownerId`, `keyHash`, `monthlyQuota`, `usageThisPeriod`, `status` (active|revoked).

---

## 4. State Lifecycles

### Design
```mermaid
stateDiagram-v2
    [*] --> Editing : buka editor (guest/login)
    Editing --> Saved : Save (butuh login + di bawah kuota)
    Editing --> [*] : tutup tanpa save (guest = hilang)
    Saved --> Saved : auto-save (overwrite)
    Saved --> Deleted : Delete (konfirmasi: URL embed rusak)
    Deleted --> [*]
```
- `Editing`: ephemeral (browser/session). **Download PNG bisa di sini tanpa login.**
- `Saved`: persisten, kena kuota Free (max 5, block-create di §0 #5). Watermark TIDAK disimpan.

### Subscription (relevan untuk Xendit prepaid)
```mermaid
stateDiagram-v2
    [*] --> Free
    Free --> ProActive : bayar (LS auto / Xendit)
    ProActive --> ProActive : renewal sukses
    ProActive --> PastDue : auto-charge gagal (channel MIT)
    ProActive --> Expired : period habis tanpa renewal (QRIS/VA prepaid)
    PastDue --> ProActive : pembayaran berhasil
    PastDue --> Expired : grace habis
    Expired --> Free : Cron downgrade
    Expired --> ProActive : bayar lagi
```
> Lihat `PRD.md` §9 untuk model billing hybrid (auto-recurring e-wallet/kartu vs prepaid QRIS/VA).

---

## 5. Action / CTA Inventory (verb precision)

| Objek | Action | Catatan precision |
|---|---|---|
| Template | Browse · Filter · **Use** (→ buat Design) | "Use", bukan "Open" |
| Design | **Save** (auto, overwrite) · **Duplicate** (instance baru) · Rename · **Delete** (konfirmasi) | Save ≠ Duplicate — beda konsekuensi |
| Design | **Download** (PNG ke device, pilih Format, ephemeral, no-login) | ≠ Copy URL |
| Design | **Copy hosted URL** (Render persisten live, login) | ≠ Download — JANGAN dua-duanya dilabel "Export" |
| Design | **Copy `<meta>` snippet** | turunan hosted URL |
| Design | **Apply Brand Kit** | action relasional |
| Render | **Generate** (verb API: params → Render) | verb khusus API |
| Brand Kit | Create · Edit · Apply · Delete | |
| API Key | Create · **Revoke** (bukan "Delete") · View usage | |

**Tiga verb yang HARUS dibedakan** (sumber inkonsistensi #1): `Download` (file lokal sementara) vs `Copy URL` (resource ter-host) vs `Generate` (API).

---

## 6. Ubiquitous Language

| Konsep | ✅ Pakai | ❌ Hindari |
|---|---|---|
| Titik awal sistem | **Template** | — |
| Karya user | **Design** | Project, Image, Creation |
| Gambar ter-host | **Render** / "Hosted Image" | Export, Output (Export = aksi, bukan benda) |
| Aksi simpan ke device | **Download** | Export, Save |
| Set brand reusable | **Brand Kit** | Theme, Preset |
| Dimensi preset | **Format** | Size, Type, Layout |

Satu nama per konsep, satu konsep per nama — konsisten di UI, help text, nama API, dan skema DB.

---

## 7. Open Questions / flag untuk engineering

1. **Cache invalidation live render:** mekanisme invalidate CDN cache `/api/og/[designId]/*` saat auto-save (revalidateTag / cache-bust query?). → keputusan engineering.
2. **Layout adaptif lintas Format:** sejauh mana auto-fit teks saat dimensi berubah (OG → LinkedIn banner)? Butuh aturan reflow/clamp. → keputusan editor.
3. **ShopeePay MIT** (dari riset): jangan asumsikan auto-recurring tanpa cek tabel channel Xendit terbaru.
4. **Snapshot opt-in?** Live render dipilih, tapi sebagian user mungkin ingin URL beku (versi rilis). Pertimbangkan fitur "pin version" pasca-MVP — TIDAK untuk v1.

---

*Conceptual model OGCraft v1 — turunan PRD v1.2 — dikunci Juni 2026.*
