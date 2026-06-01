import { currentUser } from "@clerk/nextjs/server";
import { db, users, type User } from "@/lib/db";

/**
 * Pastikan user Clerk yang sedang login punya baris di tabel `users` (Neon).
 * Dipanggil di server (mis. saat masuk dashboard). Upsert by Clerk user id.
 * Pendekatan "sync on demand" — webhook Clerk menyusul untuk sync penuh
 * (perubahan email / delete account). Lihat docs/STRUCTURE.md.
 */
export async function ensureUser(): Promise<User | null> {
  const clerkUser = await currentUser();
  if (!clerkUser) return null;

  const email =
    clerkUser.primaryEmailAddress?.emailAddress ??
    clerkUser.emailAddresses[0]?.emailAddress ??
    "";
  const name =
    [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") ||
    clerkUser.username ||
    null;

  const [row] = await db
    .insert(users)
    .values({
      id: clerkUser.id,
      email,
      name,
      imageUrl: clerkUser.imageUrl,
    })
    .onConflictDoUpdate({
      target: users.id,
      set: { email, name, imageUrl: clerkUser.imageUrl, updatedAt: new Date() },
    })
    .returning();

  return row;
}
