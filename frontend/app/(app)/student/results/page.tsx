"use client";

import { useLoad } from "@/lib/use-load";
import { getResults } from "@/lib/student-api";

export default function Page() {
  const { data, error } = useLoad(getResults);
  if (!data) return <p role="status">{error || "Loading…"}</p>;
  if (!data.released) return <p>Results not released yet.</p>;

  return (
    <div className="mx-auto grid max-w-4xl gap-4">
      <h1 className="text-3xl font-black">Results: {data.final_score}</h1>
      {data.items.map((r) => (
        <article key={r.problem} className="rounded-2xl border border-edge bg-white p-5">
          <h2 className="font-black">{r.problem}: {r.verdict}, score {r.score}</h2>
          <p className="mt-2">AI review: {r.ai_feedback}</p>
          <p>Teacher: {r.teacher_feedback}</p>
        </article>
      ))}
      {data.standings.length > 0 && (
        <section className="rounded-2xl border border-edge bg-white p-5">
          <h2 className="font-black">Standings</h2>
          {data.standings.map((s) => <p key={s.rank}>{s.rank}. {s.name}, {s.score}</p>)}
        </section>
      )}
    </div>
  );
}