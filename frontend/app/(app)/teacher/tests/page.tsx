"use client";

import Link from "next/link";
import { useLoad } from "@/lib/use-load";
import { listTests } from "@/lib/teacher-api";

export default function Page() {
  const { data, error } = useLoad(listTests);

  return (
    <div className="mx-auto grid max-w-4xl gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-black">Tests</h1>
        <Link href="/teacher/tests/new" className="rounded-full bg-lime px-5 py-2 font-black hover:brightness-95">New test</Link>
      </div>
      {!data && <p role="status">{error || "Loading…"}</p>}
      {data?.length === 0 && <p>No tests yet. Create one from your published problems.</p>}
      {data?.map((t) => (
        <Link key={t.id} href={`/teacher/tests/${t.id}`} className="flex items-center justify-between rounded-2xl border border-edge bg-white p-5 transition hover:-translate-y-0.5 hover:border-coal">
          <span><strong>{t.title}</strong><span className="block text-sm">{t.opens.replace("T", " ")}, {t.minutes} minutes, code {t.access_code}</span></span>
          <span className="font-bold">{t.released ? "Results released" : "Not released"}</span>
        </Link>
      ))}
    </div>
  );
}