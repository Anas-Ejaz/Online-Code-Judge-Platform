"use client";

import Editor from "@monaco-editor/react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import Markdown from "react-markdown";
import type { Language } from "@/lib/student-api";
import { getProblem, publishProblem, saveProblem, type PublishResult, type TeacherProblem, type TestCase } from "@/lib/teacher-api";

const INPUT = "w-full rounded-xl border border-edge bg-white px-3 py-2 focus:outline-2 focus:outline-coal";
const BTN = "rounded-full px-5 py-2 font-black disabled:opacity-50";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-3 rounded-2xl border border-edge bg-white p-5">
      <h2 className="text-lg font-black">{title}</h2>
      {children}
    </section>
  );
}

function CaseRow({ c, onChange, onDelete }: { c: TestCase; onChange: (c: TestCase) => void; onDelete: () => void }) {
  return (
    <div className={`grid gap-2 rounded-xl border p-3 ${c.hidden ? "border-coal bg-coal/5" : "border-edge"}`}>
      <div className="flex items-center justify-between">
        <span className={`rounded-full px-3 py-1 text-sm font-bold ${c.hidden ? "bg-coal text-lime" : "bg-lime"}`}>
          {c.hidden ? "Hidden: students never see this" : "Public example"}
        </span>
        <button onClick={onDelete} className="text-sm font-bold text-red-700 underline">Delete</button>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-bold">Input
          <textarea value={c.input} onChange={(e) => onChange({ ...c, input: e.target.value })} className={`${INPUT} font-mono font-normal`} rows={3} />
        </label>
        <label className="grid gap-1 text-sm font-bold">Expected output
          <textarea value={c.output} onChange={(e) => onChange({ ...c, output: e.target.value })} className={`${INPUT} font-mono font-normal`} rows={3} />
        </label>
      </div>
    </div>
  );
}

export function ProblemForm({ id }: { id: number }) {
  const router = useRouter();
  const [p, setP] = useState<TeacherProblem | null>(null);
  const [language, setLanguage] = useState<Language>("python");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<PublishResult | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getProblem(id).then(setP).catch((e: Error) => setMessage(e.message));
  }, [id]);

  if (!p) return <p role="status">{message || "Loading…"}</p>;
  const problem = p;

  function update<K extends keyof TeacherProblem>(key: K, value: TeacherProblem[K]) {
    setP({ ...problem, [key]: value });
  }

  function addCase(hidden: boolean) {
    const nextId = Math.max(0, ...problem.tests.map((t) => t.id)) + 1;
    update("tests", [...problem.tests, { id: nextId, input: "", output: "", hidden }]);
  }

  async function save() {
    setBusy(true);
    setMessage("");
    try {
      const saved = await saveProblem(problem);
      if (id === 0) router.replace(`/teacher/problems/${saved.id}`);
      else { setP(saved); setMessage("Saved."); }
    } catch (err) {
      setMessage((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function publish() {
    setBusy(true);
    setResult(null);
    try {
      await saveProblem(problem);
      setResult(await publishProblem(problem.id));
      setP(await getProblem(problem.id));
    } catch (err) {
      setMessage((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-5">
      <h1 className="text-3xl font-black">{id === 0 ? "New problem" : "Edit problem"}</h1>

      <Section title="Statement">
        <label className="grid gap-1 font-bold">Title
          <input value={problem.title} onChange={(e) => update("title", e.target.value)} className={`${INPUT} font-normal`} />
        </label>
        <div className="grid gap-3 lg:grid-cols-2">
          <label className="grid gap-1 font-bold">Markdown
            <textarea value={problem.statement} onChange={(e) => update("statement", e.target.value)} rows={10} className={`${INPUT} font-mono font-normal`} />
          </label>
          <div>
            <p className="font-bold">Live preview</p>
            <div className="md mt-1 min-h-40 rounded-xl border border-edge bg-paper p-3"><Markdown>{problem.statement}</Markdown></div>
          </div>
        </div>
      </Section>

      <Section title="Limits and marking">
        <div className="grid gap-3 sm:grid-cols-4">
          <label className="grid gap-1 font-bold">Time limit (ms)
            <input type="number" min={100} value={problem.time_limit_ms} onChange={(e) => update("time_limit_ms", Number(e.target.value))} className={`${INPUT} font-normal`} />
          </label>
          <label className="grid gap-1 font-bold">Memory (MB)
            <input type="number" min={16} value={problem.memory_mb} onChange={(e) => update("memory_mb", Number(e.target.value))} className={`${INPUT} font-normal`} />
          </label>
          <label className="grid gap-1 font-bold">Marks
            <input type="number" min={0} value={problem.marks} onChange={(e) => update("marks", Number(e.target.value))} className={`${INPUT} font-normal`} />
          </label>
          <label className="grid gap-1 font-bold">Comparison
            <select value={problem.comparison} onChange={(e) => update("comparison", e.target.value as TeacherProblem["comparison"])} className={`${INPUT} font-normal`}>
              <option value="exact">Exact match</option>
              <option value="ignore_whitespace">Ignore extra whitespace</option>
              <option value="float">Floating point tolerance</option>
            </select>
          </label>
        </div>
      </Section>

      <Section title="Starter code">
        <select aria-label="Starter code language" value={language} onChange={(e) => setLanguage(e.target.value as Language)} className={`${INPUT} w-40`}>
          <option value="python">Python</option>
          <option value="cpp">C++</option>
        </select>
        <div className="overflow-hidden rounded-xl">
          <Editor height="220px" theme="vs-dark" path={`starter-${language}`} language={language} value={problem.starter_code[language]}
            onChange={(v) => update("starter_code", { ...problem.starter_code, [language]: v ?? "" })} />
        </div>
      </Section>

      <Section title="Test cases">
        {problem.tests.length === 0 && <p>No tests yet. Add at least one hidden test before publishing.</p>}
        {problem.tests.map((c) => (
          <CaseRow key={c.id} c={c}
            onChange={(next) => update("tests", problem.tests.map((t) => (t.id === c.id ? next : t)))}
            onDelete={() => update("tests", problem.tests.filter((t) => t.id !== c.id))} />
        ))}
        <div className="flex gap-2">
          <button onClick={() => addCase(false)} className={`${BTN} border border-coal`}>Add public test</button>
          <button onClick={() => addCase(true)} className={`${BTN} bg-coal text-lime`}>Add hidden test</button>
        </div>
      </Section>

      <Section title="Reference solution">
        <div className="flex flex-wrap items-center gap-3">
          <select aria-label="Reference language" value={problem.reference_language} onChange={(e) => update("reference_language", e.target.value as Language)} className={`${INPUT} w-40`}>
            <option value="python">Python</option>
            <option value="cpp">C++</option>
          </select>
          <label className="font-bold">Upload file
            <input type="file" accept=".py,.cpp,.txt" className="ml-2 font-normal"
              onChange={async (e) => { const f = e.target.files?.[0]; if (f) update("reference_solution", await f.text()); }} />
          </label>
        </div>
        <textarea aria-label="Reference solution code" value={problem.reference_solution} onChange={(e) => update("reference_solution", e.target.value)} rows={8} className={`${INPUT} font-mono`} />
      </Section>

      <div className="flex flex-wrap items-center gap-3">
        <button disabled={busy} onClick={() => void save()} className={`${BTN} border border-coal`}>Save draft</button>
        <button disabled={busy || id === 0} onClick={() => void publish()} className={`${BTN} bg-lime`}>Publish</button>
        {id === 0 && <span className="text-sm">Save first, then publish.</span>}
        <span role="status">{message}</span>
      </div>

      {result && (
        <p role="alert" className={`rounded-xl p-4 font-bold ${result.ok ? "bg-lime" : "bg-red-100 text-red-700"}`}>
          {result.failed_test ? `Test ${result.failed_test} failed. ` : ""}{result.message}
        </p>
      )}
    </div>
  );
}