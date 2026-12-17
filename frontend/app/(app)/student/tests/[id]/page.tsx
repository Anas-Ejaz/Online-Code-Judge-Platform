"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback } from "react";
import { useLoad } from "@/lib/use-load";
import { getTest } from "@/lib/student-api";

export default function Page() {
  const id = Number(useParams<{ id: string }>().id);
  const load = useCallback(() => getTest(id), [id]);
  const { data, error } = useLoad(load);
  if (!data) return <p role="status">{error || "Loading…"}</p>;

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-edge bg-white p-8">
      <h1 className="text-3xl font-black">{data.title}</h1>
      <p className="my-3">{data.starts}, {data.minutes} minutes, set by {data.teacher}</p>
      {data.status === "open" ? (
        <Link href={`/student/tests/${id}/solve`} className="inline-block rounded-full bg-lime px-6 py-3 font-black">Start test</Link>
      ) : (
        <p role="status">{data.status === "upcoming" ? "This test is not open yet." : "This test is closed."}</p>
      )}
    </div>
  );
}