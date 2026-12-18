"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/role-provider";
import { listUsers, resetPassword, setActive, type AdminUser } from "@/lib/admin-api";

const FIELD = "rounded-full border border-edge bg-white px-4 py-2";
const SMALL = "rounded-full border border-coal px-3 py-1 hover:bg-lime disabled:opacity-40";

export default function Page() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [message, setMessage] = useState("");

  const refresh = useCallback(() => {
    listUsers().then(setUsers).catch((e: Error) => setMessage(e.message));
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  function act(fn: () => Promise<{ message?: string } | unknown>, ok: string) {
    fn()
      .then((res) => {
        const reply = (res as { message?: string } | null)?.message;
        setMessage(reply ?? ok);
        refresh();
      })
      .catch((e: Error) => setMessage(e.message));
  }

  if (!users) return <p role="status">{message || "Loading…"}</p>;

  const q = search.trim().toLowerCase();
  const rows = users.filter(
    (u) => (!role || u.role === role) && (!q || u.full_name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)),
  );

  return (
    <div className="mx-auto grid max-w-5xl gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-black">Users</h1>
        <Link href="/admin/users/new" className="rounded-full bg-lime px-5 py-2 font-black hover:brightness-95">New user</Link>
      </div>

      <div className="flex flex-wrap gap-2">
        <input type="search" aria-label="Search users" placeholder="Search name or email" value={search} onChange={(e) => setSearch(e.target.value)} className={`${FIELD} min-w-64`} />
        <select aria-label="Filter by role" value={role} onChange={(e) => setRole(e.target.value)} className={FIELD}>
          <option value="">All roles</option>
          <option value="student">Students</option>
          <option value="teacher">Teachers</option>
          <option value="admin">Admins</option>
        </select>
      </div>
      <p role="status">{message}</p>

      <div className="overflow-x-auto rounded-2xl border border-edge bg-white p-3">
        <table className="w-full text-left">
          <thead>
            <tr><th scope="col" className="p-2">Name</th><th scope="col">Email</th><th scope="col">Role</th><th scope="col">Status</th><th scope="col">Last login</th><th scope="col"><span className="sr-only">Actions</span></th></tr>
          </thead>
          <tbody>
            {rows.map((u) => {
              const isMe = u.email === me?.email;
              return (
                <tr key={u.id} className="border-t border-edge">
                  <td className="p-2 font-bold">{u.full_name}</td>
                  <td>{u.email}</td>
                  <td className="capitalize">{u.role}</td>
                  <td>{u.active ? "Active" : "Deactivated"}</td>
                  <td>{u.last_login ?? "Never"}</td>
                  <td className="flex flex-wrap gap-1 py-2">
                    <Link href={`/admin/users/${u.id}`} className={SMALL}>Edit</Link>
                    <button disabled={isMe} title={isMe ? "You can’t deactivate yourself" : undefined}
                      onClick={() => act(() => setActive(u.id, !u.active), u.active ? "User deactivated." : "User activated.")} className={SMALL}>
                      {u.active ? "Deactivate" : "Activate"}
                    </button>
                    <button onClick={() => act(() => resetPassword(u.id), "Password reset.")} className={SMALL}>Reset password</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-3">No users match your search.</p>}
      </div>
    </div>
  );
}