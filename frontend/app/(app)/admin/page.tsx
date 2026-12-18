"use client";

import Link from "next/link";
import { useLoad } from "@/lib/use-load";
import { getAdminDashboard } from "@/lib/admin-api";

const CARD = "rounded-2xl border border-edge bg-white p-5";

export default function Page() {
  const { data, error } = useLoad(getAdminDashboard);
  if (!data) return <p role="status">{error || "Loading…"}</p>;

  const stats = [
    ["Students", data.counts.student],
    ["Teachers", data.counts.teacher],
    ["Admins", data.counts.admin],
    ["Deactivated", data.inactive],
  ] as const;

  return (
    <div className="mx-auto grid max-w-5xl gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-black">Dashboard</h1>
        <div className="flex gap-2">
          <Link href="/admin/users/new" className="rounded-full bg-lime px-5 py-2 font-black hover:brightness-95">New user</Link>
          <Link href="/admin/import" className="rounded-full border border-coal px-5 py-2 font-black hover:bg-white">Import students</Link>
        </div>
      </div>

      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className={CARD}><dt>{label}</dt><dd className="text-4xl font-black">{value}</dd></div>
        ))}
      </dl>

      <section className={CARD}>
        <div className="flex items-center justify-between">
          <h2 className="font-black">Recent activity</h2>
          <Link href="/admin/audit" className="underline">See all</Link>
        </div>
        {data.recent.map((a) => (
          <p key={a.id} className="flex justify-between gap-3 py-2">
            <span>{a.actor}: {a.action}, {a.target}</span>
            <span className="text-sm">{a.time}</span>
          </p>
        ))}
      </section>
    </div>
  );
}