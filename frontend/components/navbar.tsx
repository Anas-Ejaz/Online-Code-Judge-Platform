"use client";

import Link from "next/link";
import { LogoMark } from "@/components/logo";
import { useRole } from "@/components/role-provider";
import type { Role } from "@/lib/api";
import { usePathname } from "next/navigation"; // add at the top

const LINKS: Record<Role, { href: string; label: string }[]> = {
  student: [
    { href: "/problems", label: "Problems" },
    { href: "/submissions", label: "My Submissions" },
  ],
  teacher: [
    { href: "/problems", label: "Problems" },
    { href: "/teacher/problems/new", label: "New Problem" },
    { href: "/submissions", label: "Submissions" },
  ],
  admin: [
    { href: "/problems", label: "Problems" },
    { href: "/submissions", label: "Submissions" },
    { href: "/users", label: "Users" },
  ],
};

export function Navbar() {
  const { role, loading } = useRole();
  // inside Navbar(), right after the useRole() line:
  const pathname = usePathname();
  if (pathname !== "/") return null;

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/80 backdrop-blur-md">
      <div className="mx-auto flex h-[11vw] w-full items-center justify-between gap-[3vw] px-[4vw] md:h-[4.6vw] md:gap-[2vw]">
        <Link href="/" className="flex items-center gap-[2.2vw] md:gap-[0.8vw]">
          <span className="flex size-[7.4vw] items-center justify-center rounded-[1.6vw] bg-ink text-lime md:size-[2.4vw] md:rounded-[0.55vw]">
            <LogoMark className="size-[4.8vw] md:size-[1.55vw]" />
          </span>
          <span className="font-mono text-[2.9vw] tracking-[0.2vw] text-ink uppercase md:text-[0.72vw] md:tracking-[0.14vw]">
            Online Code Judge
          </span>
        </Link>

        <nav className="flex items-center gap-[2.4vw] md:gap-[1.5vw]">
          {role &&
            LINKS[role].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hidden font-mono text-[0.72vw] tracking-[0.12vw] text-muted uppercase transition hover:text-ink sm:inline"
              >
                {link.label}
              </Link>
            ))}

          {!loading && !role && (
            <div className="flex items-center gap-[2vw] md:gap-[0.7vw]">
              <Link
                href="/login"
                className="rounded-[1.4vw] border border-line px-[4vw] py-[2.2vw] text-[2.8vw] font-semibold text-ink transition hover:border-ink md:rounded-[0.6vw] md:px-[1.3vw] md:py-[0.65vw] md:text-[0.8vw]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-[1.4vw] bg-ink px-[4vw] py-[2.2vw] text-[2.8vw] font-semibold text-white transition hover:bg-ink/90 md:rounded-[0.6vw] md:px-[1.3vw] md:py-[0.65vw] md:text-[0.8vw]"
              >
                Get Started
              </Link>
            </div>
          )}

          {role && (
            <span className="flex items-center gap-[2vw] rounded-full border border-line bg-card px-[3.5vw] py-[2vw] font-mono text-[2.4vw] tracking-[0.14vw] text-ink uppercase md:gap-[0.5vw] md:px-[1vw] md:py-[0.45vw] md:text-[0.68vw]">
              <span className="size-[1.6vw] rounded-full bg-lime md:size-[0.5vw]" />
              {role}
            </span>
          )}
        </nav>
      </div>
    </header>
  );
}
