"use client";

import { useState, type MouseEvent } from "react";

/** Hero code window with a soft mouse-follow 3D tilt. */
export function CodeWindow() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  function handleMove(event: MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    // Pointer position inside the card, from -0.5 (left/top) to 0.5 (right/bottom)
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: y * -8, y: x * 10 });
  }

  return (
    <div
      className="relative [perspective:140vw]"
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
    >
      {/* Lime glow behind the card */}
      <div
        className="animate-float-glow absolute -inset-[5vw] rounded-full bg-lime/45 blur-[6vw]"
        aria-hidden
      />

      <div
        className="relative overflow-hidden rounded-[2.2vw] border border-black/10 bg-night transition-transform duration-200 ease-out will-change-transform md:rounded-[1.3vw]"
        style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-[5vw] py-[3.5vw] font-mono text-[2.6vw] text-white/50 md:px-[2vw] md:py-[1.2vw] md:text-[0.78vw]">
          <span className="flex gap-[1.5vw] md:gap-[0.55vw]">
            <span className="size-[2.4vw] rounded-full bg-white/20 md:size-[0.85vw]" />
            <span className="size-[2.4vw] rounded-full bg-white/20 md:size-[0.85vw]" />
            <span className="size-[2.4vw] rounded-full bg-lime md:size-[0.85vw]" />
          </span>
          <span>solution.py</span>
          <span className="flex items-center gap-[1.4vw] text-lime md:gap-[0.5vw]">
            <span className="animate-pulse-dot size-[1.4vw] rounded-full bg-lime md:size-[0.5vw]" />
            RUNNING
          </span>
        </div>

        <pre className="overflow-x-auto px-[5vw] py-[5vw] font-mono text-[3.1vw] leading-[1.9] text-zinc-200 md:px-[2vw] md:py-[1.8vw] md:text-[1.02vw]">
          <span className="text-lime">def</span> two_sum(nums, target):{"\n"}
          {"    seen = {}\n"}
          {"    "}
          <span className="text-lime">for</span> i, n{" "}
          <span className="text-lime">in</span> enumerate(nums):{"\n"}
          {"        "}
          <span className="text-lime">if</span> target - n{" "}
          <span className="text-lime">in</span> seen:{"\n"}
          {"            "}
          <span className="text-lime">return</span> [seen[target - n], i]
          {"\n"}
          {"        seen[n] = i"}
        </pre>

        <div className="flex items-center justify-between border-t border-white/10 px-[5vw] py-[3.5vw] font-mono text-[2.5vw] text-white/50 md:px-[2vw] md:py-[1.1vw] md:text-[0.76vw]">
          <span>PYTHON 3.12</span>
          <span className="text-lime">5 / 5 TESTS PASSED</span>
        </div>
      </div>

      {/* Floating chip (desktop only so it never covers the code on phones) */}
      <div className="absolute -bottom-[2.5vw] -left-[2vw] hidden rounded-[1.2vw] border border-line bg-card px-[1.6vw] py-[1vw] shadow-[0_0.6vw_1.6vw_rgba(13,15,12,0.1)] md:block">
        <p className="font-mono text-[0.64vw] tracking-[0.14vw] text-muted uppercase">
          Sandbox
        </p>
        <p className="text-[0.95vw] font-semibold">network: none</p>
      </div>
    </div>
  );
}
