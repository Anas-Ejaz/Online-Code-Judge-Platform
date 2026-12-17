"use client";

import Link from "next/link";
import { JoinForm } from "@/components/join-form";
import { useLoad } from "@/lib/use-load";
import { getTests } from "@/lib/student-api";

export default function Page() {
  const { data, error } = useLoad(getTests);

  return (
    <div className="mx-auto grid max-w-4xl gap-4">
      <h1 className="text-3xl font-black">My tests</h1>
      <JoinForm />
      {!data && <p role="status">{error || "Loading…"}</p>}
      {data?.length === 0 && <p>No tests yet. Join one with a code.</p>}
      {data?.map((t) => (
        <Link key={t.id} href={`/student/tests/${t.id}`} className="flex justify-between rounded-2xl border border-edge bg-white p-5 transition hover:-translate-y-0.5 hover:border-coal">
          <span><strong>{t.title}</strong><span className="block text-sm">{t.starts}, {t.teacher}</span></span>
          <span className="capitalize">{t.status}</span>
        </Link>
      ))}
    </div>
  );
}