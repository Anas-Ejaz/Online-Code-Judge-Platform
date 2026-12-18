"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { Language } from "@/lib/student-api";
import { useLoad } from "@/lib/use-load";
import { createTest, listProblems, listStudents, type NewTest } from "@/lib/teacher-api";

const INPUT = "w-full rounded-xl border border-edge bg-white px-3 py-2 font-normal focus:outline-2 focus:outline-coal";

function toggle<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

export function TestForm() {
  const router = useRouter();
  const problems = useLoad(listProblems);
  const students = useLoad(listStudents);
  const [t, setT] = useState<NewTest>({
    title: "", opens: "", closes: "", minutes: 60, languages: ["python"],
    submission_limit: 10, scoring: "best", access_code: "", problem_ids: [], student_ids: [],
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function set<K extends keyof NewTest>(key: K, value: NewTest[K]) {
    setT((prev) => ({ ...prev, [key]: value }));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (t.closes <= t.opens) return setError("The closing time must be after the opening time.");
    if (t.problem_ids.length === 0) return setError("Pick at least one problem.");
    if (t.languages.length === 0) return setError("Allow at least one language.");
    setBusy(true);
    setError("");
    try {
      const created = await createTest(t);
      router.push(`/teacher/tests/${created.id}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  const published = problems.data?.filter((p) => p.status === "published") ?? [];

  return (
    <form onSubmit={submit} className="mx-auto grid max-w-3xl gap-4 rounded-2xl border border-edge bg-white p-6">
      <h1 className="text-3xl font-black">New test</h1>
      <label className="grid gap-1 font-bold">Title
        <input required value={t.title} onChange={(e) => set("title", e.target.value)} className={INPUT} />
      </label>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="grid gap-1 font-bold">Opens
          <input required type="datetime-local" value={t.opens} onChange={(e) => set("opens", e.target.value)} className={INPUT} />
        </label>
        <label className="grid gap-1 font-bold">Closes
          <input required type="datetime-local" value={t.closes} onChange={(e) => set("closes", e.target.value)} className={INPUT} />
        </label>
        <label className="grid gap-1 font-bold">Duration (minutes)
          <input required type="number" min={1} value={t.minutes} onChange={(e) => set("minutes", Number(e.target.value))} className={INPUT} />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="grid gap-1 font-bold">Submissions per problem
          <input required type="number" min={1} value={t.submission_limit} onChange={(e) => set("submission_limit", Number(e.target.value))} className={INPUT} />
        </label>
        <label className="grid gap-1 font-bold">Scoring
          <select value={t.scoring} onChange={(e) => set("scoring", e.target.value as NewTest["scoring"])} className={INPUT}>
            <option value="best">Best submission</option>
            <option value="last">Last submission</option>
          </select>
        </label>
        <label className="grid gap-1 font-bold">Access code
          <div className="flex gap-2">
            <input required value={t.access_code} onChange={(e) => set("access_code", e.target.value.toUpperCase())} className={INPUT} />
            <button type="button" onClick={() => set("access_code", crypto.randomUUID().slice(0, 6).toUpperCase())} className="rounded-full border border-coal px-3 font-bold">Suggest</button>
          </div>
        </label>
      </div>

      <fieldset className="grid gap-1">
        <legend className="font-bold">Allowed languages</legend>
        {(["python", "cpp"] as Language[]).map((l) => (
          <label key={l} className="flex items-center gap-2">
            <input type="checkbox" checked={t.languages.includes(l)} onChange={() => set("languages", toggle(t.languages, l))} />
            {l === "cpp" ? "C++" : "Python"}
          </label>
        ))}
      </fieldset>

      <fieldset className="grid gap-1">
        <legend className="font-bold">Problems (published only)</legend>
        {published.length === 0 && <p>No published problems yet.</p>}
        {published.map((p) => (
          <label key={p.id} className="flex items-center gap-2">
            <input type="checkbox" checked={t.problem_ids.includes(p.id)} onChange={() => set("problem_ids", toggle(t.problem_ids, p.id))} />
            {p.title} ({p.marks} marks)
          </label>
        ))}
      </fieldset>

      <fieldset className="grid gap-1">
        <legend className="font-bold">Assign students</legend>
        {students.data?.map((s) => (
          <label key={s.id} className="flex items-center gap-2">
            <input type="checkbox" checked={t.student_ids.includes(s.id)} onChange={() => set("student_ids", toggle(t.student_ids, s.id))} />
            {s.name}
          </label>
        ))}
      </fieldset>

      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-red-700">{error}</p>}
      <button disabled={busy} className="rounded-full bg-lime py-3 font-black disabled:opacity-50">{busy ? "Creating…" : "Create test"}</button>
    </form>
  );
}