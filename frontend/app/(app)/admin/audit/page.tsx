"use client";

import { useState } from "react";
import { useLoad } from "@/lib/use-load";
import { listAudit } from "@/lib/admin-api";

export default function Page() {
  const { data, error } = useLoad(listAudit);
  const [search, setSearch] = useState("");
  if (!data) return <p role="status">{error || "Loading…"}</p>;

  const q = search.trim().toLowerCase();
  const rows = data.filter((a) => !q || `${a.actor} ${a.action} ${a.target}`.toLowerCase().includes(q));

  return (
    <div className="mx-auto grid max-w-5xl gap-4">
      <h1 className="text-3xl font-black">Audit log</h1>
      <input type="search" aria-label="Search audit log" placeholder="Search actor, action or target" value={search} onChange={(e) => setSearch(e.target.value)} className="w-full max-w-sm rounded-full border border-edge bg-white px-4 py-2" />
      <div className="overflow-x-auto rounded-2xl border border-edge bg-white p-3">
        <table className="w-full text-left">
          <thead><tr><th scope="col" className="p-2">Time</th><th scope="col">Who</th><th scope="col">Action</th><th scope="col">Target</th></tr></thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.id} className="border-t border-edge">
                <td className="p-2">{a.time}</td><td>{a.actor}</td><td>{a.action}</td><td>{a.target}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-3">No log entries match.</p>}
      </div>
    </div>
  );
}