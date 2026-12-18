"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import type { Role } from "@/lib/api";
import { createUser, getUser, updateUser, type NewUser } from "@/lib/admin-api";

const INPUT = "w-full rounded-xl border border-edge bg-white px-3 py-2 font-normal focus:outline-2 focus:outline-coal";

export function UserForm({ id }: { id: number }) {
  const router = useRouter();
  const [form, setForm] = useState<NewUser | null>(id === 0 ? { full_name: "", email: "", role: "student" } : null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (id === 0) return;
    getUser(id)
      .then((u) => setForm({ full_name: u.full_name, email: u.email, role: u.role }))
      .catch((e: Error) => setError(e.message));
  }, [id]);

  if (!form) return <p role="status">{error || "Loading…"}</p>;
  const user = form;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (id === 0) await createUser(user);
      else await updateUser(id, user);
      router.push("/admin/users");
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto grid max-w-lg gap-4 rounded-2xl border border-edge bg-white p-6">
      <h1 className="text-3xl font-black">{id === 0 ? "New user" : "Edit user"}</h1>
      <label className="grid gap-1 font-bold">Full name
        <input required value={user.full_name} onChange={(e) => setForm({ ...user, full_name: e.target.value })} className={INPUT} autoComplete="off" />
      </label>
      <label className="grid gap-1 font-bold">Email
        <input required type="email" value={user.email} onChange={(e) => setForm({ ...user, email: e.target.value })} className={INPUT} autoComplete="off" />
      </label>
      <label className="grid gap-1 font-bold">Role
        <select value={user.role} onChange={(e) => setForm({ ...user, role: e.target.value as Role })} className={INPUT}>
          <option value="student">Student</option>
          <option value="teacher">Teacher</option>
          <option value="admin">Admin</option>
        </select>
      </label>
      {id === 0 && <p className="text-sm">The new user gets an email with a temporary password.</p>}
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-red-700">{error}</p>}
      <button disabled={busy} className="rounded-full bg-lime py-3 font-black disabled:opacity-50">{busy ? "Saving…" : "Save user"}</button>
    </form>
  );
}