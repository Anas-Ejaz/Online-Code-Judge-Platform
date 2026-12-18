"use client";

import Link from "next/link";
import { StatusBadge } from "@/components/status-badge";
import { useLoad } from "@/lib/use-load";
import { listProblems } from "@/lib/teacher-api";

export default function Page() {
  const { data, error } = useLoad(listProblems);

  return (
    <div className="mx-auto grid max-w-4xl gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-black">Problems</h1>
        <Link href="/teacher/problems/new" className="rounded-full bg-lime px-5 py-2 font-black hover:brightness-95">New problem</Link>
      </div>
      {!data && <p role="status">{error || "Loading…"}</p>}
      {data?.length === 0 && <p>No problems yet. Create your first one.</p>}
      {data?.map((p) => (
        <Link key={p.id} href={`/teacher/problems/${p.id}`} className="flex items-center justify-between rounded-2xl border border-edge bg-white p-5 transition hover:-translate-y-0.5 hover:border-coal">
          <span><strong>{p.title || "Untitled"}</strong><span className="block text-sm">{p.marks} marks, {p.tests.length} tests</span></span>
          <StatusBadge status={p.status} />
        </Link>
      ))}
    </div>
  );
}