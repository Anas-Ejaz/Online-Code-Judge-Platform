"use client";

import { useEffect, useState } from "react";

const TESTS = [
  { id: 1, input: "nums=[2,7,11,15], target=9", expected: "[0,1]" },
  { id: 2, input: "nums=[3,2,4], target=6", expected: "[1,2]" },
  { id: 3, input: "nums=[3,3], target=6", expected: "[0,1]" },
  { id: 4, input: "nums=[-1,-2,-3,-4,-5], target=-8", expected: "[2,4]" },
  { id: 5, input: "nums=[0,4,3,0], target=0", expected: "[0,3]" },
];

type Status = "idle" | "running" | "done";
type RowState = "waiting" | "running" | "passed";

const ROW_STYLES: Record<RowState, string> = {
  waiting: "border-line bg-canvas text-muted",
  running: "border-ink/30 bg-white text-ink",
  passed: "border-lime bg-lime/25 text-ink",
};

const ROW_LABELS: Record<RowState, string> = {
  waiting: "PENDING",
  running: "RUNNING…",
  passed: "PASSED ✓",
};

/** Fake judge run: tests pass one by one so visitors can feel the flow. */
export function JudgeDemo() {
  const [status, setStatus] = useState<Status>("idle");
  const [passed, setPassed] = useState(0);

  useEffect(() => {
    if (status !== "running") return;

    if (passed >= TESTS.length) {
      setStatus("done");
      return;
    }

    const timer = setTimeout(() => setPassed((n) => n + 1), 600);
    return () => clearTimeout(timer);
  }, [status, passed]);

  function run() {
    setPassed(0);
    setStatus("running");
  }

  function reset() {
    setPassed(0);
    setStatus("idle");
  }

  const allPassed = passed === TESTS.length;

  const verdictClass = allPassed
    ? "border-lime bg-lime text-ink"
    : status === "running"
      ? "border-ink/25 bg-white text-ink"
      : "border-line bg-canvas text-muted";

  const verdictText = allPassed
    ? `Accepted — ${TESTS.length} / ${TESTS.length} tests passed`
    : status === "running"
      ? `Judging test ${passed + 1} of ${TESTS.length}…`
      : "Ready — press Run tests";

  return (
    <div className="grid gap-[4vw] overflow-hidden rounded-[2.4vw] border border-line bg-card md:grid-cols-[0.9fr_1.1fr] md:gap-0 md:rounded-[1.4vw]">
      {/* Left: problem */}
      <div className="flex flex-col border-b border-line p-[5vw] md:border-r md:border-b-0 md:p-[2.2vw]">
        <p className="font-mono text-[2.2vw] tracking-[0.18vw] text-muted uppercase md:text-[0.68vw]">
          Problem 001
        </p>
        <h3 className="mt-[2vw] text-[length:var(--fs-h3)] font-bold uppercase md:mt-[0.8vw]">
          Two Sum
        </h3>
        <p className="mt-[2vw] text-[length:var(--fs-small)] leading-[1.7] text-muted md:mt-[0.7vw]">
          Given an array of integers <code>nums</code> and a <code>target</code>,
          return the indices of the two numbers that add up to the target.
        </p>

        <pre className="mt-[3vw] rounded-[1.4vw] border border-line bg-canvas px-[3.5vw] py-[2.6vw] font-mono text-[2.6vw] leading-[1.8] text-ink md:mt-[1.1vw] md:rounded-[0.7vw] md:px-[1.1vw] md:py-[0.8vw] md:text-[0.78vw]">
          {"nums = [2, 7, 11, 15]\ntarget = 9\n\noutput -> [0, 1]"}
        </pre>

        <div className="mt-auto flex flex-wrap gap-[2vw] pt-[5vw] md:gap-[0.7vw] md:pt-[1.6vw]">
          <button
            onClick={run}
            disabled={status === "running"}
            className="rounded-[1.4vw] bg-ink px-[5vw] py-[3vw] text-[2.9vw] font-semibold text-white transition hover:bg-ink/90 disabled:opacity-50 md:rounded-[0.7vw] md:px-[1.7vw] md:py-[0.85vw] md:text-[0.82vw]"
          >
            {status === "running" ? "Judging…" : "Run tests"}
          </button>
          <button
            onClick={reset}
            disabled={status === "idle"}
            className="rounded-[1.4vw] border border-line px-[5vw] py-[3vw] text-[2.9vw] font-semibold text-ink transition hover:border-ink disabled:opacity-40 md:rounded-[0.7vw] md:px-[1.7vw] md:py-[0.85vw] md:text-[0.82vw]"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Right: test results */}
      <div className="flex flex-col p-[5vw] md:p-[2.2vw]">
        <div className="flex items-center justify-between font-mono text-[2.2vw] tracking-[0.16vw] text-muted uppercase md:text-[0.68vw]">
          <span>Test results</span>
          <span>
            {passed} / {TESTS.length} passed
          </span>
        </div>

        <div className="mt-[3vw] grid gap-[1.6vw] md:mt-[1.2vw] md:gap-[0.6vw]">
          {TESTS.map((test, index) => {
            const state: RowState =
              index < passed
                ? "passed"
                : status === "running" && index === passed
                  ? "running"
                  : "waiting";

            return (
              <div
                key={test.id}
                className={`flex items-center justify-between gap-[2vw] rounded-[1.2vw] border px-[3.5vw] py-[2.6vw] font-mono text-[2.6vw] transition-colors duration-300 md:rounded-[0.6vw] md:px-[1.1vw] md:py-[0.72vw] md:text-[0.78vw] ${ROW_STYLES[state]}`}
              >
                <span>Test {test.id}</span>
                <span className="hidden truncate text-muted lg:inline">
                  {test.input}
                </span>
                <span className="shrink-0 font-semibold">
                  {ROW_LABELS[state]}
                </span>
              </div>
            );
          })}
        </div>

        <div
          className={`mt-auto flex items-center gap-[2vw] rounded-[1.4vw] border px-[3.5vw] py-[2.8vw] font-mono text-[2.6vw] tracking-[0.12vw] uppercase transition-colors duration-500 md:mt-[1.4vw] md:gap-[0.6vw] md:rounded-[0.7vw] md:px-[1.1vw] md:py-[0.85vw] md:text-[0.76vw] ${verdictClass}`}
        >
          <span
            className={`size-[1.6vw] shrink-0 rounded-full md:size-[0.5vw] ${
              allPassed
                ? "bg-ink"
                : status === "running"
                  ? "animate-pulse-dot bg-ink"
                  : "bg-muted"
            }`}
          />
          {verdictText}
        </div>
      </div>
    </div>
  );
}
