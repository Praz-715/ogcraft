import { setRequestLocale } from "next-intl/server";
import { use } from "react";

// Stub — Visual Editor (PRD §7.2). Diisi di Phase 2.
export default function EditorPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = use(params);
  setRequestLocale(locale);
  return (
    <main className="flex min-h-screen items-center justify-center text-neutral-500">
      <p>Editor — coming soon.</p>
    </main>
  );
}
