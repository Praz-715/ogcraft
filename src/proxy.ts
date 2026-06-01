import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Next 16: konvensi "middleware" → "proxy". Komposisi Clerk + next-intl.
const handleI18nRouting = createMiddleware(routing);

// Route wajib login (locale-prefixed): /en/dashboard, /id/dashboard, ...
const isProtectedRoute = createRouteMatcher(["/:locale/dashboard(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
    await auth.protect();
  }

  // /api = route handler murni (REST API, webhooks) → jangan diutak-atik i18n.
  if (req.nextUrl.pathname.startsWith("/api")) {
    return;
  }

  // next-intl: deteksi locale (cookie → Accept-Language → default en) + redirect "/".
  // TODO (PRD §6): tambah deteksi geo-IP Vercel (Indonesia → /id).
  return handleI18nRouting(req);
});

export const config = {
  matcher: [
    // Semua route kecuali internal Next & file statis.
    "/((?!_next|_vercel|.*\\..*).*)",
    // Paksa jalan di /api & /trpc supaya Clerk bisa autentikasi.
    "/(api|trpc)(.*)",
  ],
};
