"use client";

import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/role-provider";
import { NEXT_TEST, STATS, UPCOMING, VERDICTS } from "@/lib/mock";

const CARD = "rounded-2xl border border-edge bg-white p-5";

export default function StudentDashboard() {
  const { user } = useAuth();
  const [message, setMessage] = useState("");

  function join(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = String(new FormData(event.currentTarget).get("code")).trim().toUpperCase();
    // Mock check: replace with the real join endpoint.
    setMessage(code === "DSA101" ? "Code accepted. You joined the test." : "That code doesn’t match a test. Check it with your teacher.");
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-5">
      <h1 className="text-3xl font-black">Hello, {user?.full_name}</h1>

      <section className="grid gap-5 rounded-2xl bg-gradient-to-r from-coal to-[#4f6b1c] p-6 text-white lg:grid-cols-2">
        <div>
          <h2 className="text-2xl font-black">{NEXT_TEST.title}</h2>
          <p className="text-white/75">{NEXT_TEST.starts}, {NEXT_TEST.minutes} minutes, set by {NEXT_TEST.teacher}</p>
        </div>
        <form onSubmit={join} className="grid content-center gap-2">
          <label htmlFor="code" className="font-bold">Access code</label>
          <div className="flex gap-2">
            <input id="code" name="code" required className="min-w-0 flex-1 rounded-full bg-white px-4 py-2 text-coal" />
            <button className="rounded-full bg-lime px-5 font-black text-coal">Join test</button>
          </div>
          <p role="status" className="text-sm">{message}</p>
        </form>
      </section>

      <dl className="grid gap-4 sm:grid-cols-3">
        {STATS.map((s) => (
          <div key={s.label} className={CARD}>
            <dt className="text-stone-600">{s.label}</dt>
            <dd className="text-4xl font-black">{s.value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-5 lg:grid-cols-[3fr_2fr]">
        <section className={CARD}>
          <h2 className="font-black">Recent verdicts</h2>
          <ul className="divide-y divide-edge">
            {VERDICTS.map((v) => (
              <li key={v.id} className="flex justify-between gap-3 py-3">
                <span>{v.problem}<span className="block text-sm text-stone-600">{v.tests} tests passed</span></span>
                <span className={`font-bold ${v.verdict === "Accepted" ? "text-green-700" : "text-red-700"}`}>{v.verdict}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className={CARD}>
          <h2 className="font-black">Upcoming tests</h2>
          <ul className="divide-y divide-edge">
            {UPCOMING.map((t) => (
              <li key={t.id} className="py-3">
                {t.title}
                <span className="block text-sm text-stone-600">{t.date}, {t.teacher}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}