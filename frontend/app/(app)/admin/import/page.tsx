"use client";

import Link from "next/link";
import { useState } from "react";
import { importStudents } from "@/lib/admin-api";

interface Parsed { line: number; full_name: string; email: string; error: string }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Expects two columns: full_name,email (a header row is optional). No quoted commas.
function parseCsv(text: string): Parsed[] {
  const lines = text.split(/\r?\n/).map((l, i) => ({ line: i + 1, cols: l.split(",").map((c) => c.trim()) })).filter((l) => l.cols.join(""));
  if (lines[0]?.cols.some((c) => c.toLowerCase() === "email")) lines.shift();

  const seen = new Set<string>();
  return lines.map(({ line, cols }) => {
    const [full_name = "", email = ""] = cols;
    let error = "";
    if (!full_name) error = "Name is missing.";
    else if (!EMAIL.test(email)) error = "Email is not valid.";
    else if (seen.has(email.toLowerCase())) error = "This email appears twice in the file.";
    seen.add(email.toLowerCase());
    return { line, full_name, email, error };
  });
}

export default function Page() {
  const [text, setText] = useState("");
  const [serverErrors, setServerErrors] = useState<{ line: number; message: string }[]>([]);
  const [summary, setSummary] = useState("");
  const [busy, setBusy] = useState(false);

  const rows = parseCsv(text);
  const valid = rows.filter((r) => !r.error);

  async function loadFile(file: File | undefined) {
    if (!file) return;
    setText(await file.text());
    setSummary("");
    setServerErrors([]);
  }

  async function run() {
    setBusy(true);
    setSummary("");
    try {
      const result = await importStudents(valid.map(({ full_name, email }) => ({ full_name, email })));
      setServerErrors(result.errors.map((e) => ({ line: valid[e.row - 1]?.line ?? e.row, message: e.message })));
      setSummary(`${result.created} students created, ${result.errors.length} rows failed.`);
    } catch (err) {
      setSummary((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-4xl gap-4">
      <h1 className="text-3xl font-black">Import students</h1>
      <section className="grid gap-3 rounded-2xl border border-edge bg-white p-5">
        <p>Upload a CSV with two columns: <code>full_name,email</code>. Everyone imported becomes a student.</p>
        <label className="font-bold">CSV file
          <input type="file" accept=".csv,text/csv" onChange={(e) => void loadFile(e.target.files?.[0])} className="ml-2 font-normal" />
        </label>
        <label className="grid gap-1 font-bold">Or paste rows here
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={5} placeholder={"full_name,email\nUmair,umair@example.com"} className="rounded-xl border border-edge p-3 font-mono font-normal" />
        </label>
      </section>

      {rows.length > 0 && (
        <section className="grid gap-3 rounded-2xl border border-edge bg-white p-5">
          <h2 className="text-lg font-black">Preview: {valid.length} ready, {rows.length - valid.length} with problems</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead><tr><th scope="col" className="py-1">Line</th><th scope="col">Name</th><th scope="col">Email</th><th scope="col">Check</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.line} className="border-t border-edge">
                    <td className="py-1">{r.line}</td><td>{r.full_name}</td><td>{r.email}</td>
                    <td className={r.error ? "font-bold text-red-700" : "font-bold text-green-700"}>{r.error || "OK"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button disabled={busy || valid.length === 0} onClick={() => void run()} className="w-fit rounded-full bg-lime px-6 py-2 font-black disabled:opacity-50">
            {busy ? "Importing…" : `Import ${valid.length} students`}
          </button>
        </section>
      )}

      {summary && <p role="status" className="rounded-xl bg-lime p-4 font-bold">{summary}</p>}
      {serverErrors.length > 0 && (
        <section role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <h2 className="font-black text-red-700">These rows were not imported</h2>
          <ul className="mt-2 list-disc pl-5">
            {serverErrors.map((e) => <li key={e.line}>Line {e.line}: {e.message}</li>)}
          </ul>
        </section>
      )}
      <Link href="/admin/users" className="underline">Back to users</Link>
    </div>
  );
}