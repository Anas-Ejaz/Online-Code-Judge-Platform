"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { HOME, useAuth } from "@/components/role-provider";
import { lato } from "@/lib/fonts";

function Field(props: { label: string; name: string; type: string; autoComplete: string; minLength?: number }) {
  const { label, ...input } = props;
  return (
    <label className="grid gap-1.5 font-bold">
      {label}
      <input {...input} required className="rounded-full border border-edge bg-white px-4 py-3 font-normal focus:outline-2 focus:outline-coal" />
    </label>
  );
}

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const { login, register } = useAuth();
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const isLogin = mode === "login";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const get = (key: string) => String(data.get(key) ?? "").trim();
    const password = String(data.get("password") ?? "");
    setError("");
    setBusy(true);
    try {
      const user = isLogin
        ? await login(get("email"), password)
        : await register(get("name"), get("email"), password);
      router.replace(HOME[user.role]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
      setBusy(false);
    }
  }

  return (
    <main className={`${lato.className} grid min-h-screen bg-paper text-coal md:grid-cols-2`}>
      <section className="hidden flex-col justify-end bg-gradient-to-b from-coal from-40% to-[#4f6b1c] p-12 text-white md:flex">
        <p className="text-5xl font-black leading-tight">Write it. Run it. Get it judged.</p>
        <p className="mt-4 max-w-md text-white/80">Every test runs in its own sandbox.</p>
      </section>

      <section className="flex items-center justify-center p-6">
        <form onSubmit={handleSubmit} className="grid w-full max-w-sm gap-4">
          <h1 className="text-3xl font-black">{isLogin ? "Log in" : "Create student account"}</h1>
          {!isLogin && <Field label="Full name" name="name" type="text" autoComplete="name" />}
          <Field label="Email" name="email" type="email" autoComplete="email" />
          <Field label="Password" name="password" type="password" minLength={8} autoComplete={isLogin ? "current-password" : "new-password"} />
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-red-700">{error}</p>}
          <button disabled={busy} className="rounded-full bg-lime py-3 font-black disabled:opacity-60">
            {busy ? "Please wait…" : isLogin ? "Log in" : "Create account"}
          </button>
          <Link href={isLogin ? "/register" : "/login"} className="text-center underline">
            {isLogin ? "New student? Create an account" : "Already have an account? Log in"}
          </Link>
        </form>
      </section>
    </main>
  );
}