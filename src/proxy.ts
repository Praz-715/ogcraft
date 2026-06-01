import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Next 16: konvensi "middleware" → "proxy" (fungsi sama, NextRequest → NextResponse).
// Deteksi locale (cookie NEXT_LOCALE → Accept-Language → default en) + redirect "/" ke locale.
// TODO (PRD §6): tambah deteksi geo-IP Vercel (Indonesia → /id) sebelum default.
// TODO: compose dengan Clerk saat auth ditambahkan.
export default createMiddleware(routing);

export const config = {
  // Skip API, internal Next, dan file statis (yang ada titik/ekstensi).
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
