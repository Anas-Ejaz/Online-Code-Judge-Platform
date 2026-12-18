"use client";

import Link from "next/link";
import { useLoad } from "@/lib/use-load";
import { getTeacherDashboard } from "@/lib/teacher-api";

const CARD = "rounded-2xl border border-edge bg-white p-5";

export default function Page() {
  const { data, error } = useLoad(getTeacherDashboard);
  if (!data) return <p role="status">{error || "Loading…"}</p>;

  const stats = [
    ["Published problems", data.published],
    ["Drafts to finish", data.drafts],
    ["Tests not released", data.open_tests],
    ["Submissions", data.to_review],
  ] as const;

  return (
    <div className="mx-auto grid max-w-5xl gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-black">Dashboard</h1>
        <div className="flex gap-2">
          <Link href="/teacher/problems/new" className="rounded-full bg-lime px-5 py-2 font-black hover:brightness-95">New problem</Link>
          <Link href="/teacher/tests/new" className="rounded-full border border-coal px-5 py-2 font-black hover:bg-white">New test</Link>
        </div>
      </div>

      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className={CARD}><dt>{label}</dt><dd className="text-4xl font-black">{value}</dd></div>
        ))}
      </dl>

      <section className={CARD}>
        <h2 className="font-black">Recent submissions</h2>
        {data.recent.length === 0 && <p>No submissions yet.</p>}
        {data.recent.map((s) => (
          <p key={s.id} className="flex justify-between gap-3 py-2">
            <span>{s.student}, {s.problem}</span>
            <strong>{s.verdict} ({s.passed} of {s.total})</strong>
          </p>
        ))}
      </section>
    </div>
  );
}