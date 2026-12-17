import Image from "next/image";
import Link from "next/link";
import { CodeWindow } from "@/components/code-window";
import { JudgeDemo } from "@/components/judge-demo";
import { SiteFooter } from "@/components/site-footer";

const FEATURES = [
  {
    n: "01",
    title: "Teacher Dashboard",
    text: "Publish problems with public and hidden test cases in minutes.",
  },
  {
    n: "02",
    title: "Browser IDE",
    text: "Students write, run and submit code with Monaco. No setup.",
  },
  {
    n: "03",
    title: "Sandboxed Judge",
    text: "Every test runs in a throwaway, network-free Docker container.",
  },
  {
    n: "04",
    title: "AI Code Review",
    text: "Gemini, with Groq fallback, explains what to fix and why.",
  },
];

const MARQUEE_ITEMS = [
  "PUBLIC TESTS",
  "HIDDEN TESTS",
  "NETWORK NONE",
  "READ-ONLY FS",
  "CAP_DROP ALL",
  "PIDS · MEM · CPU LIMITS",
  "1 CONTAINER PER TEST",
];

const STEPS = [
  {
    n: "01",
    title: "Teacher publishes",
    text: "Writes the statement, starter code, public samples and hidden tests. Hidden data never leaves the server.",
  },
  {
    n: "02",
    title: "Student solves",
    text: "Codes in the browser with Monaco, runs the public samples, and submits when ready.",
  },
  {
    n: "03",
    title: "Worker judges",
    text: "Each test runs in a fresh sandboxed container. Then the AI judge explains the result.",
  },
];

const CLASSROOM_POINTS = [
  "Works on any lab computer with a browser",
  "Public samples to practice, hidden tests for grading",
  "The same sandbox flags on every single run",
];

const STATS = [
  { value: "3", label: "Role types", sub: "Admin · Teacher · Student" },
  { value: "2", label: "Judges", sub: "Deterministic + AI" },
  { value: "0", label: "Network access", sub: "Inside the sandbox" },
  { value: "1", label: "Container", sub: "Per single test case" },
];

const ROLES = [
  {
    name: "Admin",
    line: "Keeps the platform healthy.",
    points: ["Manages users and roles", "Monitors submissions"],
  },
  {
    name: "Teacher",
    line: "Builds the problem set.",
    points: ["Publishes problems + tests", "Reviews class submissions"],
  },
  {
    name: "Student",
    line: "Solves and learns.",
    points: ["Writes code in the browser", "Gets verdicts + AI review"],
  },
];

const PROBLEMS = [
  {
    n: "001",
    slug: "two-sum",
    title: "Two Sum",
    difficulty: "Easy",
    rate: "54.2%",
    tags: ["Arrays", "Hash Map"],
  },
  {
    n: "002",
    slug: "valid-parentheses",
    title: "Valid Parentheses",
    difficulty: "Easy",
    rate: "61.8%",
    tags: ["Stack", "Strings"],
  },
  {
    n: "003",
    slug: "course-schedule",
    title: "Course Schedule",
    difficulty: "Medium",
    rate: "38.5%",
    tags: ["Graphs", "Topological Sort"],
  },
];

const FAQ = [
  {
    q: "How is my code judged?",
    a: "Every test case runs in its own disposable Docker container: no network, read-only filesystem, dropped capabilities and strict CPU, memory and process limits. The container is destroyed after each run.",
  },
  {
    q: "Can students see the hidden tests?",
    a: "No. Hidden inputs and outputs never leave the backend — they are not sent to the browser, the sandbox or the AI provider.",
  },
  {
    q: "How does the AI review work?",
    a: "After the deterministic verdict, the AI judge reviews the submitted code for clarity, complexity and edge cases. Gemini is primary, with Groq as fallback.",
  },
  {
    q: "Which languages are supported?",
    a: "Python first. The judge engine is language-agnostic and new runtimes plug in as sandbox images.",
  },
];

function SectionLabel({
  index,
  title,
  hint,
}: {
  index: string;
  title: string;
  hint?: string;
}) {
  return (
    <div className="flex items-end justify-between gap-[3vw]">
      <p className="eyebrow">
        <span className="size-[1.6vw] bg-lime md:size-[0.55vw]" />
        {index} / {title}
      </p>
      {hint && (
        <p className="hidden font-mono text-[0.7vw] tracking-[0.14vw] text-muted uppercase md:block">
          {hint}
        </p>
      )}
    </div>
  );
}

export default function HomePage() {
  return (
    <main id="top" className="w-full overflow-hidden">
      {/* ---------- Hero ---------- */}
      <section className="mx-auto grid w-full gap-[9vw] px-[4vw] pt-[8vw] pb-[10vw] md:grid-cols-[1.05fr_0.95fr] md:items-center md:gap-[4vw] md:pt-[4.5vw] md:pb-[6vw]">
        <div className="rise">
          <p className="eyebrow text-muted">
            <span className="size-[1.8vw] bg-lime md:size-[0.55vw]" />
            Online Code Judge
          </p>

          <h1 className="mt-[4vw] text-[length:var(--fs-hero)] leading-[0.92] font-black tracking-[-0.3vw] md:mt-[1.6vw]">
            JUDGE
            <br />
            <span className="text-lime">CODE.</span>
          </h1>

          <p className="mt-[5vw] max-w-[88vw] font-mono text-[length:var(--fs-body)] leading-[1.8] tracking-[0.06vw] text-muted uppercase md:mt-[1.8vw] md:max-w-[33vw]">
            Teachers publish problems. Students solve them in the browser.
            <span className="text-ink"> Sandboxed tests judge the code.</span>
          </p>

          <div className="mt-[6vw] flex flex-wrap items-center gap-[2.5vw] md:mt-[2.4vw] md:gap-[0.9vw]">
            <Link
              href="/login"
              className="rounded-[1.6vw] bg-ink px-[6vw] py-[3.6vw] text-[3.2vw] font-semibold text-white transition hover:bg-ink/90 md:rounded-[0.8vw] md:px-[2.4vw] md:py-[1.15vw] md:text-[0.92vw]"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="rounded-[1.6vw] bg-lime px-[6vw] py-[3.6vw] text-[3.2vw] font-semibold text-ink transition hover:brightness-95 md:rounded-[0.8vw] md:px-[2.4vw] md:py-[1.15vw] md:text-[0.92vw]"
            >
              Get Started
            </Link>
          </div>
        </div>

        <CodeWindow />
      </section>

      {/* ---------- Marquee strip ---------- */}
      <section className="marquee overflow-hidden border-y border-line bg-card py-[2.4vw] md:py-[0.9vw]">
        <div className="animate-marquee flex w-max">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              className="flex shrink-0 items-center"
              aria-hidden={copy === 1}
            >
              {MARQUEE_ITEMS.map((item) => (
                <span
                  key={item}
                  className="flex items-center gap-[2vw] px-[2vw] font-mono text-[2.4vw] tracking-[0.15vw] text-muted uppercase md:gap-[1.4vw] md:px-[1.4vw] md:text-[0.8vw]"
                >
                  <span className="size-[1.2vw] rounded-full bg-lime md:size-[0.4vw]" />
                  {item}
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* ---------- 01 What it does ---------- */}
      <section
        id="what-it-does"
        className="mx-auto w-full scroll-mt-[12vw] px-[4vw] py-[11vw] md:scroll-mt-[5vw] md:py-[5.5vw]"
      >
        <SectionLabel index="01" title="What it does" hint="From problem to verdict" />

        <div className="mt-[6vw] grid gap-[2.6vw] md:mt-[2.4vw] md:grid-cols-2 md:gap-[1.2vw] lg:grid-cols-4">
          {FEATURES.map((f) => (
            <article
              key={f.n}
              className="group flex flex-col rounded-[2.4vw] border border-line bg-card p-[5.5vw] transition-all duration-300 hover:-translate-y-[0.6vw] hover:border-lime hover:shadow-[0_1.6vw_3vw_rgba(13,15,12,0.08)] md:rounded-[1.2vw] md:p-[1.8vw]"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-[6vw] items-center justify-center rounded-[1.4vw] border border-line transition-colors duration-300 group-hover:border-lime group-hover:bg-lime md:size-[2.4vw] md:rounded-[0.6vw]">
                  <span className="size-[1.8vw] rounded-full bg-lime transition-colors duration-300 group-hover:bg-ink md:size-[0.7vw]" />
                </span>
                <span className="font-mono text-[3vw] text-lime md:text-[0.9vw]">
                  {f.n}
                </span>
              </div>
              <h3 className="mt-[6vw] text-[length:var(--fs-h3)] font-bold tracking-[0.02vw] uppercase md:mt-[2vw]">
                {f.title}
              </h3>
              <p className="mt-[1.8vw] text-[length:var(--fs-body)] leading-[1.7] text-muted md:mt-[0.6vw]">
                {f.text}
              </p>
              <span className="mt-[4.5vw] font-mono text-[3vw] text-muted transition-all duration-300 group-hover:translate-x-[0.6vw] group-hover:text-ink md:mt-[1.5vw] md:text-[0.95vw]">
                →
              </span>
            </article>
          ))}
        </div>
      </section>

      {/* ---------- 02 Interactive judge demo ---------- */}
      <section
        id="judge"
        className="mx-auto w-full scroll-mt-[12vw] px-[4vw] pb-[11vw] md:scroll-mt-[5vw] md:pb-[5.5vw]"
      >
        <SectionLabel index="02" title="Try the judge" hint="Sample problem · live simulation" />

        <h2 className="mt-[4vw] max-w-[90vw] text-[length:var(--fs-h2)] leading-[0.95] font-black tracking-[-0.15vw] uppercase md:mt-[1.6vw] md:max-w-[46vw]">
          Watch a submission{" "}
          <span className="font-serif font-normal tracking-normal text-lime normal-case italic">
            get judged.
          </span>
        </h2>

        <div className="mt-[5vw] md:mt-[2.4vw]">
          <JudgeDemo />
        </div>

        <p className="mt-[3vw] font-mono text-[2.3vw] tracking-[0.1vw] text-muted uppercase md:mt-[1vw] md:text-[0.68vw]">
          Simulation — in the real judge every test runs in its own sandboxed
          container.
        </p>
      </section>

      {/* ---------- 03 How it works ---------- */}
      <section id="how-it-works" className="scroll-mt-[12vw] border-t border-line md:scroll-mt-[5vw]">
        <div className="mx-auto w-full px-[4vw] py-[11vw] md:py-[5.5vw]">
          <SectionLabel index="03" title="How it works" hint="Three steps" />

          <div className="mt-[6vw] grid gap-[6vw] md:mt-[2.6vw] md:grid-cols-3 md:gap-[1.6vw]">
            {STEPS.map((step) => (
              <div
                key={step.n}
                className="border-t border-line pt-[3.5vw] transition-colors duration-300 hover:border-ink md:pt-[1.4vw]"
              >
                <span className="font-mono text-[3.4vw] text-lime md:text-[1.1vw]">
                  {step.n}
                </span>
                <h3 className="mt-[2vw] text-[length:var(--fs-h3)] font-bold uppercase md:mt-[1vw]">
                  {step.title}
                </h3>
                <p className="mt-[1.8vw] text-[length:var(--fs-body)] leading-[1.7] text-muted md:mt-[0.6vw]">
                  {step.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- 04 Made for the classroom ---------- */}
      <section className="mx-auto w-full px-[4vw] pb-[11vw] md:pb-[5.5vw]">
        <SectionLabel index="04" title="Made for the classroom" hint="Less setup, more thinking" />

        <div className="mt-[6vw] grid gap-[6vw] md:mt-[2.6vw] md:grid-cols-[1fr_0.95fr] md:items-center md:gap-[3.4vw]">
          <div className="photo-wrap relative aspect-[4/3] overflow-hidden rounded-[2.8vw] border border-line bg-ink md:rounded-[1.6vw]">
            <Image
              src="/images/classroom.jpg"
              alt="Students coding at desktops in a computer lab while a teacher helps"
              fill
              sizes="(min-width: 768px) 48vw, 92vw"
              className="photo object-cover"
            />
            <div className="absolute inset-0 bg-lime/15 mix-blend-multiply" aria-hidden />
            <span className="absolute bottom-[4vw] left-[4vw] rounded-full bg-canvas/90 px-[3.5vw] py-[1.8vw] font-mono text-[2.2vw] tracking-[0.12vw] text-ink uppercase backdrop-blur md:bottom-[1.4vw] md:left-[1.4vw] md:px-[1vw] md:py-[0.5vw] md:text-[0.64vw]">
              Computer lab · zero setup
            </span>
          </div>

          <div>
            <h2 className="text-[length:var(--fs-h2)] leading-[0.95] font-black tracking-[-0.15vw] uppercase">
              Less setup.
              <br />
              More{" "}
              <span className="font-serif font-normal tracking-normal text-lime normal-case italic">
                thinking.
              </span>
            </h2>
            <p className="mt-[4vw] max-w-[88vw] text-[length:var(--fs-body)] leading-[1.7] text-muted md:mt-[1.6vw] md:max-w-[34vw]">
              No installs, no lab configuration, no grading spreadsheets.
              Students open a browser tab and start typing. Teachers set the
              rules once and the judge enforces them for everyone.
            </p>

            <ul className="mt-[5vw] grid gap-[2.4vw] md:mt-[2vw] md:gap-[0.9vw]">
              {CLASSROOM_POINTS.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-[2.2vw] text-[length:var(--fs-body)] md:gap-[0.7vw]"
                >
                  <span className="mt-[0.9vw] flex size-[3vw] shrink-0 items-center justify-center rounded-full bg-lime font-mono text-[2vw] text-ink md:mt-[0.26vw] md:size-[0.95vw] md:text-[0.6vw]">
                    ✓
                  </span>
                  {point}
                </li>
              ))}
            </ul>

            <Link
              href="#how-it-works"
              className="mt-[5vw] inline-flex items-center gap-[1.8vw] font-mono text-[2.5vw] tracking-[0.14vw] uppercase underline-offset-[0.7vw] hover:underline md:mt-[2vw] md:gap-[0.5vw] md:text-[0.74vw]"
            >
              See how judging works <span className="text-lime">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- Stats ---------- */}
      <section className="mx-auto w-full px-[4vw]">
        <div className="grid grid-cols-2 gap-[0.15vw] overflow-hidden rounded-[2.4vw] border border-line bg-line md:grid-cols-4 md:rounded-[1.2vw]">
          {STATS.map((s) => (
            <div
              key={s.label}
              className="group bg-card px-[5.5vw] py-[5.5vw] transition-colors duration-300 hover:bg-lime md:px-[2vw] md:py-[2vw]"
            >
              <p className="text-[length:var(--fs-stat)] leading-[1] font-bold tracking-[-0.1vw]">
                {s.value}
              </p>
              <p className="mt-[1.4vw] font-mono text-[2.2vw] tracking-[0.16vw] uppercase md:mt-[0.4vw] md:text-[0.68vw]">
                {s.label}
              </p>
              <p className="mt-[0.8vw] font-mono text-[2.2vw] text-muted transition-colors group-hover:text-ink/70 md:mt-[0.25vw] md:text-[0.66vw]">
                {s.sub}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- 05 Roles ---------- */}
      <section
        id="roles"
        className="mx-auto w-full scroll-mt-[12vw] px-[4vw] py-[11vw] md:scroll-mt-[5vw] md:py-[5.5vw]"
      >
        <SectionLabel index="05" title="Built for three roles" hint="Access control on the server" />

        <div className="mt-[6vw] grid gap-[2.6vw] md:mt-[2.4vw] md:grid-cols-3 md:gap-[1.4vw]">
          {ROLES.map((r, i) => {
            const dark = i === 1;
            return (
              <article
                key={r.name}
                className={`flex flex-col justify-between rounded-[2.6vw] p-[6vw] transition-transform duration-300 hover:-translate-y-[0.5vw] md:rounded-[1.4vw] md:p-[2.2vw] ${
                  dark
                    ? "bg-night text-white shadow-[0_1.4vw_3vw_rgba(13,15,12,0.18)]"
                    : "border border-line bg-card"
                }`}
              >
                <div>
                  <p
                    className={`font-mono text-[2.3vw] tracking-[0.16vw] uppercase md:text-[0.68vw] ${
                      dark ? "text-lime" : "text-muted"
                    }`}
                  >
                    Role 0{i + 1}
                  </p>
                  <h3 className="mt-[2vw] text-[7vw] leading-[1] font-black uppercase md:mt-[0.8vw] md:text-[2.6vw]">
                    {r.name}
                  </h3>
                  <p
                    className={`mt-[2vw] text-[length:var(--fs-small)] md:mt-[0.8vw] ${
                      dark ? "text-white/60" : "text-muted"
                    }`}
                  >
                    {r.line}
                  </p>
                </div>

                <ul className="mt-[6vw] grid gap-[1.8vw] md:mt-[2.4vw] md:gap-[0.65vw]">
                  {r.points.map((p) => (
                    <li
                      key={p}
                      className="flex items-center gap-[2vw] text-[length:var(--fs-body)] md:gap-[0.6vw]"
                    >
                      <span
                        className={`size-[1.4vw] shrink-0 rounded-full md:size-[0.42vw] ${
                          dark ? "bg-lime" : "bg-ink"
                        }`}
                      />
                      {p}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      {/* ---------- 06 Pick a problem ---------- */}
      <section
        id="problems"
        className="mx-auto w-full scroll-mt-[12vw] px-[4vw] pb-[11vw] md:scroll-mt-[5vw] md:pb-[5.5vw]"
      >
        <SectionLabel index="06" title="Pick a problem" hint="Sample from the public set" />

        <h2 className="mt-[4vw] max-w-[90vw] text-[length:var(--fs-h2)] leading-[0.95] font-black tracking-[-0.15vw] uppercase md:mt-[1.6vw] md:max-w-[44vw]">
          Start with something{" "}
          <span className="font-serif font-normal tracking-normal text-lime normal-case italic">
            small.
          </span>
        </h2>

        <div className="mt-[6vw] grid gap-[6vw] md:mt-[2.6vw] md:grid-cols-[0.72fr_1.28fr] md:gap-[3vw]">
          <div className="photo-wrap relative aspect-[4/3] overflow-hidden rounded-[2.8vw] border border-line bg-ink md:aspect-[3/4] md:rounded-[1.6vw]">
            <Image
              src="/images/desk.jpg"
              alt="Over-the-shoulder view of a student typing code on a laptop"
              fill
              sizes="(min-width: 768px) 32vw, 92vw"
              className="photo object-cover"
            />
            <div className="absolute inset-0 bg-lime/15 mix-blend-multiply" aria-hidden />
            <span className="absolute bottom-[4vw] left-[4vw] rounded-full bg-canvas/90 px-[3.5vw] py-[1.8vw] font-mono text-[2.2vw] tracking-[0.12vw] text-ink uppercase backdrop-blur md:bottom-[1.4vw] md:left-[1.4vw] md:px-[1vw] md:py-[0.5vw] md:text-[0.64vw]">
              Write · run · submit
            </span>
          </div>

          <div>
            {PROBLEMS.map((p) => (
              <Link
                key={p.slug}
                href={`/problems/${p.slug}`}
                className="group grid grid-cols-[auto_1fr_auto] items-center gap-[3.5vw] border-b border-line py-[4.5vw] transition-colors hover:border-ink md:gap-[1.2vw] md:py-[1.35vw]"
              >
                <span className="font-mono text-[2.4vw] text-muted md:text-[0.72vw]">
                  {p.n}
                </span>

                <span>
                  <span className="block text-[length:var(--fs-h3)] font-bold tracking-[0.01vw] uppercase transition-transform duration-300 group-hover:translate-x-[0.4vw]">
                    {p.title}
                  </span>
                  <span className="mt-[1.6vw] flex flex-wrap gap-[1.4vw] md:mt-[0.55vw] md:gap-[0.4vw]">
                    {p.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-line px-[2.4vw] py-[0.8vw] font-mono text-[1.9vw] tracking-[0.1vw] text-muted uppercase md:px-[0.7vw] md:py-[0.22vw] md:text-[0.56vw]"
                      >
                        {tag}
                      </span>
                    ))}
                  </span>
                </span>

                <span className="text-right">
                  <span className="flex items-center justify-end gap-[1vw] font-mono text-[2.2vw] uppercase md:gap-[0.35vw] md:text-[0.66vw]">
                    <span
                      className={`size-[1.2vw] rounded-full md:size-[0.4vw] ${
                        p.difficulty === "Easy" ? "bg-lime" : "bg-ink"
                      }`}
                    />
                    {p.difficulty}
                  </span>
                  <span className="mt-[1.2vw] block font-mono text-[2vw] text-muted md:mt-[0.35vw] md:text-[0.62vw]">
                    {p.rate} accepted
                  </span>
                </span>
              </Link>
            ))}

            <Link
              href="/problems"
              className="mt-[4.5vw] inline-flex items-center gap-[1.5vw] font-mono text-[2.4vw] tracking-[0.14vw] uppercase underline-offset-[0.7vw] hover:underline md:mt-[1.6vw] md:gap-[0.5vw] md:text-[0.74vw]"
            >
              Browse all problems <span className="text-lime">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- 07 FAQ ---------- */}
      <section id="faq" className="scroll-mt-[12vw] border-t border-line md:scroll-mt-[5vw]">
        <div className="mx-auto w-full px-[4vw] py-[11vw] md:py-[5.5vw]">
          <SectionLabel index="07" title="Questions" hint="Short answers" />

          <div className="faq mt-[6vw] grid gap-[2vw] md:mt-[2.4vw] md:gap-[0.9vw]">
            {FAQ.map((item) => (
              <details
                key={item.q}
                className="group rounded-[2.2vw] border border-line bg-card px-[5.5vw] py-[4.5vw] transition-colors open:border-ink/30 md:rounded-[1.1vw] md:px-[1.8vw] md:py-[1.3vw]"
              >
                <summary className="flex items-center justify-between gap-[3vw] text-[length:var(--fs-lead)] font-semibold">
                  {item.q}
                  <span className="faq-plus font-mono text-[length:var(--fs-lead)] text-lime transition-transform duration-300">
                    +
                  </span>
                </summary>
                <p className="mt-[2.5vw] max-w-[82vw] text-[length:var(--fs-body)] leading-[1.7] text-muted md:mt-[0.9vw] md:max-w-[64vw]">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Closing CTA ---------- */}
      <section className="mx-auto w-full px-[4vw] pt-[6vw] pb-[10vw] md:pt-[3vw] md:pb-[5vw]">
        <div className="relative overflow-hidden rounded-[3.4vw] bg-night px-[6.5vw] py-[11vw] text-white md:rounded-[1.8vw] md:px-[4vw] md:py-[4.6vw]">
          <div
            className="animate-float-glow absolute -top-[10vw] -right-[8vw] size-[40vw] rounded-full bg-lime/25 blur-[8vw] md:size-[22vw]"
            aria-hidden
          />
          <p className="eyebrow relative text-lime">
            <span className="size-[1.6vw] bg-lime md:size-[0.55vw]" />
            Ready when you are
          </p>
          <h2 className="relative mt-[4vw] text-[length:var(--fs-h2)] leading-[0.95] font-black tracking-[-0.15vw] uppercase md:mt-[1.4vw]">
            Write code.
            <br />
            <span className="font-serif font-normal tracking-normal text-lime normal-case italic">
              We judge it.
            </span>
          </h2>
          <div className="relative mt-[6vw] flex flex-wrap gap-[2.5vw] md:mt-[2.4vw] md:gap-[0.9vw]">
            <Link
              href="/register"
              className="rounded-[1.6vw] bg-lime px-[6vw] py-[3.6vw] text-[3.2vw] font-semibold text-ink transition hover:brightness-95 md:rounded-[0.8vw] md:px-[2.4vw] md:py-[1.15vw] md:text-[0.92vw]"
            >
              Get Started
            </Link>
            <Link
              href="/login"
              className="rounded-[1.6vw] border border-white/25 px-[6vw] py-[3.6vw] text-[3.2vw] font-semibold text-white transition hover:border-lime md:rounded-[0.8vw] md:px-[2.4vw] md:py-[1.15vw] md:text-[0.92vw]"
            >
              Login
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
