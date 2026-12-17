"use client";

import Editor from "@monaco-editor/react";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/api";
import { useLoad } from "@/lib/use-load";
import { createSubmission, getProblems, getSubmission, type Language, type Submission } from "@/lib/student-api";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const ICON = { todo: "○", attempted: "◐", solved: "●" };

export default function Page() {
  const testId = Number(useParams<{ id: string }>().id);
  const load = useCallback(() => getProblems(testId), [testId]);
  const { data, error } = useLoad(load);
  const [index, setIndex] = useState(0);
  const [language, setLanguage] = useState<Language>("python");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [input, setInput] = useState("");
  const [result, setResult] = useState<Submission | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);

  if (!data) return <p role="status">{error || "Loading…"}</p>;
  if (!data[index]) return <p>This test has no problems yet.</p>;

  const problem = data[index];
  const key = `${problem.id}-${language}`;
  const code = drafts[key] ?? problem.starter_code[language];

  async function send(mode: "run" | "submit") {
    setBusy(true);
    setResult(null);
    setMessage("Judging…");
    try {
      let sub = await createSubmission({ test_id: testId, problem_id: problem.id, language, code, mode, custom_input: mode === "run" ? input : undefined });
      let delay = 1500;
      let failures = 0;
      while (alive.current && sub.state !== "finished") {
        await wait(delay);
        try {
          sub = await getSubmission(sub.id);
          delay = 1500;
          failures = 0;
        } catch (err) {
          if (++failures >= 5) throw err;
          delay *= 2; // back off
        }
      }
      setResult(sub);
      setMessage("");
    } catch (err) {
      setMessage(err instanceof ApiError && err.status === 429 ? "Too many attempts. Wait a minute, then try again." : (err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[2fr_3fr]">
      <section className="rounded-2xl border border-edge bg-white p-5">
        <div className="flex flex-wrap gap-2">
          {data.map((p, i) => (
            <button key={p.id} disabled={busy} onClick={() => { setIndex(i); setResult(null); setMessage(""); }}
              className={`rounded-full border px-3 py-1 hover:bg-lime ${i === index ? "border-coal bg-lime" : "border-edge"}`}>
              {ICON[p.status]} {p.title}
            </button>
          ))}
        </div>
        <h1 className="mt-4 text-2xl font-black">{problem.title}</h1>
        <p className="mt-2 whitespace-pre-wrap">{problem.statement}</p>
        {problem.examples.map((ex, i) => (
          <pre key={i} className="mt-3 overflow-x-auto rounded-xl bg-paper p-3 text-sm">{`Input\n${ex.input}\n\nOutput\n${ex.output}`}</pre>
        ))}
      </section>

      <section className="grid content-start gap-3">
        <select aria-label="Language" value={language} onChange={(e) => setLanguage(e.target.value as Language)} className="w-40 rounded-full border border-edge bg-white px-3 py-2">
          <option value="python">Python</option>
          <option value="cpp">C++</option>
        </select>
        <div className="overflow-hidden rounded-2xl">
          <Editor height="420px" theme="vs-dark" path={key} language={language} value={code}
            onChange={(v) => setDrafts((d) => ({ ...d, [key]: v ?? "" }))} />
        </div>
        <textarea aria-label="Custom input" placeholder="Custom input for Run" value={input} onChange={(e) => setInput(e.target.value)} className="rounded-xl border border-edge bg-white p-3 font-mono text-sm" />
        <div className="flex gap-2">
          <button disabled={busy} onClick={() => void send("run")} className="rounded-full border border-coal px-6 py-2 font-bold hover:bg-white disabled:opacity-50">Run</button>
          <button disabled={busy} onClick={() => void send("submit")} className="rounded-full bg-lime px-6 py-2 font-black hover:brightness-95 disabled:opacity-50">Submit</button>
        </div>
        <div role="status" className="rounded-xl bg-coal p-4 text-white">
          {message || (result ? <>
            <strong>{result.verdict}</strong>
            {result.total !== undefined && <p>{result.passed} of {result.total} passed</p>}
            {result.output && <pre className="whitespace-pre-wrap">{result.output}</pre>}
          </> : "Output appears here.")}
        </div>
      </section>
    </div>
  );
}