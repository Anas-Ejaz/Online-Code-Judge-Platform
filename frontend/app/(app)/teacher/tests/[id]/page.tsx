"use client";

import { useParams } from "next/navigation";
import { useCallback, useState, type FormEvent } from "react";
import { useLoad } from "@/lib/use-load";
import { getStandings, getTeacherTest, listSubmissions, overrideScore, rejudge, releaseResults, type TeacherSubmission } from "@/lib/teacher-api";

const CARD = "rounded-2xl border border-edge bg-white p-5";
const SELECT = "rounded-full border border-edge bg-white px-3 py-2";
const unique = (values: string[]) => [...new Set(values)];

function Review({ sub, act }: { sub: TeacherSubmission; act: (fn: () => Promise<unknown>, ok: string) => void }) {
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    act(() => overrideScore(sub.id, Number(data.get("score")), String(data.get("feedback"))), "Score saved.");
  }

  return (
    <div className="grid gap-4 rounded-2xl border border-coal bg-white p-5 lg:grid-cols-2">
      <div>
        <h3 className="font-black">Code by {sub.student}</h3>
        <pre className="mt-2 overflow-x-auto rounded-xl bg-coal p-3 text-sm text-white">{sub.code}</pre>
        <button onClick={() => act(() => rejudge(sub.id), "Rejudge queued.")} className="mt-3 rounded-full border border-coal px-5 py-2 font-bold hover:bg-lime">Rejudge</button>
      </div>
      <div className="grid content-start gap-3">
        <div className="rounded-xl bg-paper p-3">
          <h3 className="font-black">AI review</h3>
          <p>{sub.ai_review}</p>
        </div>
        <form key={sub.id} onSubmit={save} className="grid gap-2">
          <label className="grid gap-1 font-bold">Score
            <input name="score" type="number" min={0} defaultValue={sub.score} required className={`${SELECT} font-normal`} />
          </label>
          <label className="grid gap-1 font-bold">Feedback for the student
            <textarea name="feedback" defaultValue={sub.feedback} rows={3} className="rounded-xl border border-edge p-3 font-normal" />
          </label>
          <button className="rounded-full bg-lime px-5 py-2 font-black">Save score</button>
        </form>
      </div>
    </div>
  );
}

export default function Page() {
  const id = Number(useParams<{ id: string }>().id);
  const [tick, setTick] = useState(0);
  const loadTest = useCallback(() => getTeacherTest(id), [id, tick]);
  const loadSubs = useCallback(() => listSubmissions(id), [id, tick]);
  const loadStandings = useCallback(() => getStandings(id), [id, tick]);
  const test = useLoad(loadTest);
  const subs = useLoad(loadSubs);
  const standings = useLoad(loadStandings);

  const [student, setStudent] = useState("");
  const [problem, setProblem] = useState("");
  const [verdict, setVerdict] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  function act(fn: () => Promise<unknown>, ok: string) {
    fn()
      .then(() => { setMessage(ok); setTick((n) => n + 1); })
      .catch((e: Error) => setMessage(e.message));
  }

  if (!test.data || !subs.data) return <p role="status">{test.error || subs.error || "Loading…"}</p>;

  const rows = subs.data.filter((s) => (!student || s.student === student) && (!problem || s.problem === problem) && (!verdict || s.verdict === verdict));
  const selected = subs.data.find((s) => s.id === openId);

  return (
    <div className="mx-auto grid max-w-5xl gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black">{test.data.title}</h1>
          <p>Access code <strong>{test.data.access_code}</strong>, {test.data.minutes} minutes</p>
        </div>
        <button disabled={test.data.released} onClick={() => act(() => releaseResults(id), "Results released to students.")}
          className="rounded-full bg-lime px-5 py-2 font-black disabled:opacity-50">
          {test.data.released ? "Results released" : "Release results"}
        </button>
      </div>
      <p role="status">{message}</p>

      <section className={CARD}>
        <h2 className="text-lg font-black">Submissions</h2>
        <div className="my-3 flex flex-wrap gap-2">
          <select aria-label="Filter by student" value={student} onChange={(e) => setStudent(e.target.value)} className={SELECT}>
            <option value="">All students</option>
            {unique(subs.data.map((s) => s.student)).map((v) => <option key={v}>{v}</option>)}
          </select>
          <select aria-label="Filter by problem" value={problem} onChange={(e) => setProblem(e.target.value)} className={SELECT}>
            <option value="">All problems</option>
            {unique(subs.data.map((s) => s.problem)).map((v) => <option key={v}>{v}</option>)}
          </select>
          <select aria-label="Filter by verdict" value={verdict} onChange={(e) => setVerdict(e.target.value)} className={SELECT}>
            <option value="">All verdicts</option>
            {unique(subs.data.map((s) => s.verdict)).map((v) => <option key={v}>{v}</option>)}
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead><tr><th className="py-2">Student</th><th>Problem</th><th>Verdict</th><th>Tests</th><th>Score</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id} className="border-t border-edge">
                  <td className="py-2">{s.student}</td><td>{s.problem}</td>
                  <td className={s.verdict === "Accepted" ? "font-bold text-green-700" : "font-bold text-red-700"}>{s.verdict}</td>
                  <td>{s.passed} of {s.total}</td><td>{s.score}</td>
                  <td><button onClick={() => setOpenId(s.id)} className="rounded-full border border-coal px-3 py-1 hover:bg-lime">Review</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <p className="py-3">No submissions match these filters.</p>}
        </div>
      </section>

      {selected && <Review sub={selected} act={act} />}

      <section className={CARD}>
        <h2 className="text-lg font-black">Standings</h2>
        {standings.data?.map((s) => <p key={s.rank} className="py-1">{s.rank}. {s.name}, {s.score}</p>)}
      </section>
    </div>
  );
}