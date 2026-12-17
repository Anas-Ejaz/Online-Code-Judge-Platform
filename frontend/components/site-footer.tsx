import Link from "next/link";
import { LogoMark } from "@/components/logo";

const PLATFORM_LINKS = [
  { href: "#what-it-does", label: "What it does" },
  { href: "#judge", label: "Try the judge" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#roles", label: "Roles" },
  { href: "#faq", label: "FAQ" },
];

const ACCOUNT_LINKS = [
  { href: "/login", label: "Login" },
  { href: "/register", label: "Get Started" },
  { href: "/problems", label: "Problems" },
  { href: "/submissions", label: "Submissions" },
];

const PROJECT_LINKS = [
  { href: "http://localhost:8000/docs", label: "API docs" },
  // TODO: replace with your GitHub repo URL when it is public
  { href: "https://github.com/", label: "Source on GitHub" },
  { href: "#judge", label: "Judge demo" },
];

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <p className="font-mono text-[2.4vw] tracking-[0.18vw] text-muted uppercase md:text-[0.66vw]">
        {title}
      </p>
      <ul className="mt-[3vw] grid gap-[2.4vw] md:mt-[1.2vw] md:gap-[0.75vw]">
        {links.map((link) => {
          const external = link.href.startsWith("http");
          return (
            <li key={link.label}>
              <Link
                href={link.href}
                {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                className="group inline-flex items-center gap-[1.4vw] text-[length:var(--fs-body)] text-ink transition-colors hover:text-ink/60 md:gap-[0.4vw]"
              >
                <span className="underline decoration-transparent underline-offset-[0.5vw] transition-colors group-hover:decoration-lime">
                  {link.label}
                </span>
                <span className="font-mono text-[2.4vw] text-muted transition-transform duration-300 group-hover:translate-x-[0.4vw] md:text-[0.7vw]">
                  ↗
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto w-full px-[4vw] pt-[12vw] md:pt-[5.5vw]">
        <div className="grid gap-[9vw] md:grid-cols-[1.25fr_0.6fr_0.6fr_0.7fr] md:gap-[3vw]">
          {/* Brand block */}
          <div>
            <div className="flex items-center gap-[2.2vw] md:gap-[0.7vw]">
              <span className="flex size-[8vw] items-center justify-center rounded-[1.8vw] bg-ink text-lime md:size-[2.5vw] md:rounded-[0.6vw]">
                <LogoMark className="size-[5.2vw] md:size-[1.65vw]" />
              </span>
              <span className="font-mono text-[2.8vw] tracking-[0.18vw] uppercase md:text-[0.74vw]">
                Online Code Judge
              </span>
            </div>
            <p className="mt-[4vw] max-w-[84vw] text-[length:var(--fs-body)] leading-[1.7] text-muted md:mt-[1.3vw] md:max-w-[22vw]">
              Teachers publish problems. Students solve them in the browser. A
              sandboxed judge and an AI reviewer do the rest.
            </p>
            <p className="mt-[3.5vw] flex items-center gap-[1.8vw] font-mono text-[2.2vw] tracking-[0.12vw] text-muted uppercase md:mt-[1.5vw] md:gap-[0.5vw] md:text-[0.66vw]">
              <span className="animate-pulse-dot size-[1.6vw] rounded-full bg-lime md:size-[0.5vw]" />
              Runs locally · docker compose up
            </p>
          </div>

          <FooterColumn title="Platform" links={PLATFORM_LINKS} />
          <FooterColumn title="Account" links={ACCOUNT_LINKS} />
          <FooterColumn title="Project" links={PROJECT_LINKS} />
        </div>
      </div>

      {/* Giant outlined wordmark bleeding off the bottom edge */}
      <div
        className="pointer-events-none mt-[10vw] overflow-hidden px-[4vw] md:mt-[4vw]"
        aria-hidden
      >
        <p className="wordmark translate-y-[16%] text-center text-[19vw] leading-[0.8] font-black tracking-[-0.4vw] uppercase md:text-[15.5vw]">
          Judge Code
        </p>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-line">
        <div className="mx-auto flex w-full flex-col gap-[2.2vw] px-[4vw] py-[4.5vw] font-mono text-[2.2vw] tracking-[0.12vw] text-muted uppercase md:flex-row md:items-center md:justify-between md:gap-[2vw] md:py-[1.5vw] md:text-[0.64vw]">
          <span>© 2026 Online Code Judge</span>
          <span>Semester project · AI Driven Software Development</span>
          <Link href="#top" className="text-ink transition hover:text-lime">
            Back to top ↑
          </Link>
        </div>
      </div>
    </footer>
  );
}
