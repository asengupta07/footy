"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Avatar from "@/components/Avatar";

const LINKS: { href: string; label: string }[] = [
  { href: "/dashboard", label: "home" },
  { href: "/predictions", label: "predict" },
  { href: "/bracket", label: "bracket" },
  { href: "/specials", label: "specials" },
  { href: "/challenges", label: "challenges" },
  { href: "/debates", label: "debates" },
  { href: "/rivalries", label: "rivalries" },
  { href: "/leaderboard", label: "table" },
  { href: "/rules", label: "rules" },
];

export default function Nav({
  username,
  displayName,
  avatarGradient,
  isAdmin,
}: {
  username: string;
  displayName: string;
  avatarGradient: string;
  isAdmin: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/70 border-b border-white/8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          <Link href="/dashboard" className="font-display font-bold text-lg shrink-0">
            <span className="text-grad-pitch">footy predz</span>
          </Link>
          <div className="flex items-center gap-3">
            {isAdmin && (
              <Link
                href="/admin"
                className={`text-xs font-mono px-2.5 py-1 rounded-md border transition-colors ${
                  pathname.startsWith("/admin")
                    ? "border-gold text-gold"
                    : "border-white/15 text-muted hover:text-gold hover:border-gold/50"
                }`}
              >
                admin
              </Link>
            )}
            <Link href={`/profile/${username}`} className="shrink-0">
              <Avatar name={displayName} gradientId={avatarGradient} size={32} />
            </Link>
            <button
              onClick={logout}
              className="text-xs text-muted hover:text-danger transition-colors"
              title="log out"
            >
              out
            </button>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto pb-2 -mx-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {LINKS.map((l) => {
            const active = pathname === l.href || pathname.startsWith(l.href + "/");
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`whitespace-nowrap text-sm px-3 py-1.5 rounded-full transition-colors ${
                  active
                    ? "bg-pitch text-background font-semibold"
                    : "text-muted hover:text-foreground hover:bg-white/5"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
