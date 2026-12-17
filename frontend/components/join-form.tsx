"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { joinTest } from "@/lib/student-api";

export function JoinForm() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const code = String(new FormData(e.currentTarget).get("code")).trim().toUpperCase();
    try {
      const test = await joinTest(code);
      router.push(`/student/tests/${test.id}`);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form onSubmit={submit} className="rounded-2xl bg-coal p-5 text-white">
      <label htmlFor="code" className="font-bold">Join with access code</label>
      <div className="mt-2 flex gap-2">
        <input id="code" name="code" required className="min-w-0 flex-1 rounded-full bg-white px-4 py-2 text-coal" />
        <button className="rounded-full bg-lime px-5 font-black text-coal hover:brightness-95">Join test</button>
      </div>
      <p role="alert" className="mt-2 text-sm">{error}</p>
    </form>
  );
}