import { getSession, type Session } from "@/lib/auth";

export async function requireAdmin(): Promise<Session | null> {
  const session = await getSession();
  if (!session || session.role !== "admin") return null;
  return session;
}
