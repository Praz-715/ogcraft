import { defineRouting } from "next-intl/routing";

// Dua pasar OGCraft: global (en) + Indonesia (id). Lihat PRD §6.
export const routing = defineRouting({
  locales: ["en", "id"],
  defaultLocale: "en",
  // localePrefix "always" → semua route di-prefix (/en/*, /id/*); "/" diarahkan middleware.
  localePrefix: "always",
});
