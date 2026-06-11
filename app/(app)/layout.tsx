import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import User from "@/models/User";
import Nav from "@/components/Nav";
import SpecialsReminder from "@/components/SpecialsReminder";
import { SPECIALS_LOCK_ISO } from "@/lib/constants";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");

  await dbConnect();
  const user = await User.findById(session.uid).lean();
  if (!user) redirect("/login");

  return (
    <>
      <Nav
        username={user.username}
        displayName={user.displayName}
        avatarGradient={user.profile.avatarGradient}
        isAdmin={user.role === "admin"}
      />
      <SpecialsReminder userId={session.uid} locksAt={SPECIALS_LOCK_ISO} />
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-8">{children}</main>
      <footer className="text-center text-xs text-muted font-mono py-8">
        footy predz — strictly for the footy gc. no randoms.
      </footer>
    </>
  );
}
