import { apiGet, apiPatch, apiPost, type Role } from "@/lib/api";
import { USE_MOCK_AUTH } from "@/lib/mock";

const USE_MOCK = USE_MOCK_AUTH;

export interface AdminUser { id: number; full_name: string; email: string; role: Role; active: boolean; last_login: string | null }
export interface NewUser { full_name: string; email: string; role: Role }
export interface AuditEntry { id: number; time: string; actor: string; action: string; target: string }
export interface Settings { allow_signup: boolean; submissions_per_minute: number; session_hours: number }
export interface ImportRow { full_name: string; email: string }
export interface ImportResult { created: number; errors: { row: number; message: string }[] }
export interface AdminDashboard { counts: Record<Role, number>; inactive: number; recent: AuditEntry[] }

// ---------- mock data (in memory, resets on reload) ----------
const users: AdminUser[] = [
  { id: 1, full_name: "Shaaf", email: "shaaf@example.com", role: "student", active: true, last_login: "2026-12-18 09:12" },
  { id: 2, full_name: "Anas", email: "anas@example.com", role: "teacher", active: true, last_login: "2026-12-17 16:40" },
  { id: 3, full_name: "Fateh", email: "admin@example.com", role: "admin", active: true, last_login: "2026-12-18 08:01" },
  { id: 4, full_name: "Umair", email: "umair@example.com", role: "student", active: true, last_login: null },
  { id: 5, full_name: "Hamza", email: "hamza@example.com", role: "student", active: false, last_login: "2026-11-30 11:20" },
];
const audit: AuditEntry[] = [
  { id: 1, time: "2026-12-18 08:01", actor: "Fateh", action: "Logged in", target: "admin@example.com" },
  { id: 2, time: "2026-12-17 16:45", actor: "Anas", action: "Published problem", target: "Two Sum" },
  { id: 3, time: "2026-12-17 10:05", actor: "Fateh", action: "Deactivated user", target: "hamza@example.com" },
];
let settings: Settings = { allow_signup: true, submissions_per_minute: 6, session_hours: 8 };

function log(action: string, target: string) {
  const time = new Date().toISOString().slice(0, 16).replace("T", " ");
  audit.unshift({ id: Date.now(), time, actor: "Fateh", action, target });
}

function findUser(id: number): AdminUser {
  const user = users.find((u) => u.id === id);
  if (!user) throw new Error("User not found.");
  return user;
}

function call<T>(mock: () => T, real: () => Promise<T>): Promise<T> {
  if (!USE_MOCK) return real();
  try {
    return Promise.resolve(structuredClone(mock()));
  } catch (err) {
    return Promise.reject(err);
  }
}

// ---------- API (change the paths to match your backend) ----------
export const getAdminDashboard = () =>
  call<AdminDashboard>(
    () => ({
      counts: {
        student: users.filter((u) => u.role === "student").length,
        teacher: users.filter((u) => u.role === "teacher").length,
        admin: users.filter((u) => u.role === "admin").length,
      },
      inactive: users.filter((u) => !u.active).length,
      recent: audit.slice(0, 5),
    }),
    () => apiGet("/admin/dashboard"),
  );

export const listUsers = () => call(() => users, () => apiGet<AdminUser[]>("/admin/users"));
export const getUser = (id: number) => call(() => findUser(id), () => apiGet<AdminUser>(`/admin/users/${id}`));

export const createUser = (u: NewUser) =>
  call(
    () => {
      if (users.some((x) => x.email === u.email.toLowerCase())) throw new Error("A user with that email already exists.");
      const created: AdminUser = { ...u, email: u.email.toLowerCase(), id: Math.max(0, ...users.map((x) => x.id)) + 1, active: true, last_login: null };
      users.push(created);
      log("Created user", created.email);
      return created;
    },
    () => apiPost<AdminUser>("/admin/users", u),
  );

export const updateUser = (id: number, u: NewUser) =>
  call(
    () => {
      const user = findUser(id);
      Object.assign(user, u);
      log("Edited user", user.email);
      return user;
    },
    () => apiPatch<AdminUser>(`/admin/users/${id}`, u),
  );

export const setActive = (id: number, active: boolean) =>
  call(
    () => {
      const user = findUser(id);
      user.active = active;
      log(active ? "Activated user" : "Deactivated user", user.email);
      return user;
    },
    () => apiPatch<AdminUser>(`/admin/users/${id}`, { active }),
  );

export const resetPassword = (id: number) =>
  call(
    () => {
      const user = findUser(id);
      log("Reset password", user.email);
      return { message: `A reset email was sent to ${user.email}.` };
    },
    () => apiPost<{ message: string }>(`/admin/users/${id}/reset-password`),
  );

export const importStudents = (rows: ImportRow[]) =>
  call<ImportResult>(
    () => {
      const result: ImportResult = { created: 0, errors: [] };
      rows.forEach((r, i) => {
        if (users.some((u) => u.email === r.email.toLowerCase())) {
          result.errors.push({ row: i + 1, message: "A user with that email already exists." });
          return;
        }
        users.push({ ...r, email: r.email.toLowerCase(), id: Math.max(0, ...users.map((x) => x.id)) + 1, role: "student", active: true, last_login: null });
        result.created += 1;
      });
      log("Imported students", `${result.created} created`);
      return result;
    },
    () => apiPost<ImportResult>("/admin/users/import", { rows }),
  );

export const listAudit = () => call(() => audit, () => apiGet<AuditEntry[]>("/admin/audit"));
export const getSettings = () => call(() => settings, () => apiGet<Settings>("/admin/settings"));

export const saveSettings = (s: Settings) =>
  call(
    () => {
      settings = { ...s };
      log("Changed settings", "platform");
      return settings;
    },
    () => apiPatch<Settings>("/admin/settings", s),
  );