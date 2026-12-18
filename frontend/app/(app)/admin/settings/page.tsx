"use client";

import { useEffect, useState, type FormEvent } from "react";
import { getSettings, saveSettings, type Settings } from "@/lib/admin-api";

const INPUT = "w-40 rounded-xl border border-edge bg-white px-3 py-2 font-normal focus:outline-2 focus:outline-coal";

export default function Page() {
  const [s, setS] = useState<Settings | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    getSettings().then(setS).catch((e: Error) => setMessage(e.message));
  }, []);

  if (!s) return <p role="status">{message || "Loading…"}</p>;
  const settings = s;

  async function save(e: FormEvent) {
    e.preventDefault();
    try {
      setS(await saveSettings(settings));
      setMessage("Settings saved.");
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  return (
    <form onSubmit={save} className="mx-auto grid max-w-lg gap-4 rounded-2xl border border-edge bg-white p-6">
      <h1 className="text-3xl font-black">Settings</h1>
      <label className="flex items-center gap-3 font-bold">
        <input type="checkbox" checked={settings.allow_signup} onChange={(e) => setS({ ...settings, allow_signup: e.target.checked })} className="size-5" />
        Let students create their own accounts
      </label>
      <label className="grid gap-1 font-bold">Submissions per minute, per student
        <input type="number" min={1} required value={settings.submissions_per_minute} onChange={(e) => setS({ ...settings, submissions_per_minute: Number(e.target.value) })} className={INPUT} />
      </label>
      <label className="grid gap-1 font-bold">Stay logged in for (hours)
        <input type="number" min={1} required value={settings.session_hours} onChange={(e) => setS({ ...settings, session_hours: Number(e.target.value) })} className={INPUT} />
      </label>
      <button className="rounded-full bg-lime py-3 font-black">Save settings</button>
      <p role="status">{message}</p>
    </form>
  );
}