import { UserButton } from "@clerk/nextjs";
import { setRequestLocale } from "next-intl/server";
import { ensureUser } from "@/lib/auth/ensure-user";

// Protected route (lihat proxy.ts). Server component: sync user → DB, lalu tampilkan.
export default async function DashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await ensureUser();

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 px-6 py-12">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <UserButton />
      </header>
      <div className="rounded-xl border border-border p-6">
        <p className="text-sm text-muted-foreground">Signed in as</p>
        <p className="text-lg font-medium">{user?.email ?? "—"}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          plan: {user?.plan} · id: {user?.id}
        </p>
      </div>
      <p className="text-sm text-muted-foreground">
        Designs, API keys, dan Brand kit menyusul (PRD §10).
      </p>
    </main>
  );
}
