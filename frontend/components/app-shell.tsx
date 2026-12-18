"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { BookOpen, ClipboardList, LayoutDashboard, LogOut, Menu, ScrollText, Settings, Trophy, Upload, Users, type LucideIcon } from "lucide-react";
import { HOME, useAuth } from "@/components/role-provider";
import { LogoMark } from "@/components/logo";
import type { Role } from "@/lib/api";
import { lato } from "@/lib/fonts";

interface NavLink { href: string; label: string; Icon: LucideIcon }

const LINKS: Record<Role, NavLink[]> = {
  student: [
    { href: "/student", label: "Dashboard", Icon: LayoutDashboard },
    { href: "/student/tests", label: "My tests", Icon: ClipboardList },
    { href: "/student/results", label: "Results", Icon: Trophy },
  ],
  teacher: [
    { href: "/teacher", label: "Dashboard", Icon: LayoutDashboard },
    { href: "/teacher/problems", label: "Problems", Icon: BookOpen },
    { href: "/teacher/tests", label: "Tests", Icon: ClipboardList },
  ],
  admin: [
    { href: "/admin", label: "Dashboard", Icon: LayoutDashboard },
    { href: "/admin/users", label: "Users", Icon: Users },
    { href: "/admin/import", label: "Import students", Icon: Upload },
    { href: "/admin/audit", label: "Audit log", Icon: ScrollText },
    { href: "/admin/settings", label: "Settings", Icon: Settings },
  ],
};

const ITEM = "group flex items-center gap-3 rounded-full border p-1.5 transition-all duration-200 hover:translate-x-1";
const CHIP = "flex size-9 items-center justify-center rounded-full transition-colors group-hover:bg-lime group-hover:text-coal";

export function AppShell({ children }: { children: ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading || !user) return <p className="p-8" role="status">Loading…</p>;

  const home = HOME[user.role];
  const allowed = pathname === home || pathname.startsWith(`${home}/`);

  return (
    <div className={`${lato.className} flex min-h-screen flex-col bg-gradient-to-b from-coal from-60% to-[#4f6b1c] text-coal md:h-screen md:flex-row`}>
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex items-center gap-2 p-4 font-bold text-white md:hidden">
        <Menu size={20} /> Menu
      </button>

      <aside className={`${open ? "flex" : "hidden"} shrink-0 text-white md:flex md:w-60`}>
        <nav aria-label="Main" className="flex w-full flex-col gap-2 p-3">
          <div className="flex items-center gap-3 px-2 py-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-white text-coal">
              <LogoMark className="size-6" />
            </span>
            <span className="text-lg font-black">Code Judge</span>
          </div>

          {LINKS[user.role].map(({ href, label, Icon }) => {
            const active = href === home ? pathname === home : pathname.startsWith(href);
            return (
              <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined}
                className={`${ITEM} ${active ? "border-lime/50 bg-white/10 shadow-lg" : "border-transparent hover:bg-white/10"}`}>
                <span className={`${CHIP} ${active ? "bg-lime text-coal" : ""}`}><Icon size={18} /></span>
                {label}
              </Link>
            );
          })}

          <p className="mt-auto border-t border-white/15 px-3 pt-4 font-bold">{user.full_name}</p>
          <button onClick={() => void logout()} className={`${ITEM} border-white/20 hover:bg-white/10`}>
            <span className={CHIP}><LogOut size={18} /></span>
            Log out
          </button>
        </nav>
      </aside>

      <main className="min-w-0 flex-1 bg-paper p-5 shadow-2xl md:overflow-y-auto md:rounded-l-[2rem] md:p-8">
        {allowed ? children : (
          <div role="alert">
            <h1 className="text-2xl font-black">403: You can’t open this page</h1>
            <Link href={home} className="underline">Go to your dashboard</Link>
          </div>
        )}
      </main>
    </div>
  );
}