import { setRequestLocale } from "next-intl/server";
import { use } from "react";

// Stub — Template gallery (PRD §7.1). Diisi di Phase 2.
export default function TemplatesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = use(params);
  setRequestLocale(locale);
  return (
    <main className="flex min-h-screen items-center justify-center text-neutral-500">
      <p>Templates — coming soon.</p>
    </main>
  );
}
