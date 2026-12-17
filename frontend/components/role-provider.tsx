"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { apiPost, getCurrentUser, type Role, type User } from "@/lib/api";
import { MOCK_USERS, USE_MOCK_AUTH } from "@/lib/mock";

export const HOME: Record<Role, string> = { admin: "/admin", teacher: "/teacher", student: "/student" };
const KEY = "mock-user";

interface AuthValue {
  user: User | null;
  role: Role | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (fullName: string, email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

function saveMock(user: User): User {
  sessionStorage.setItem(KEY, JSON.stringify(user));
  return user;
}

async function loadUser(): Promise<User | null> {
  if (!USE_MOCK_AUTH) return getCurrentUser();
  const saved = sessionStorage.getItem(KEY);
  return saved ? (JSON.parse(saved) as User) : null;
}

export function RoleProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const finish = useCallback((next: User) => {
    setUser(next);
    return next;
  }, []);

  async function login(email: string, password: string): Promise<User> {
    if (USE_MOCK_AUTH) {
      const found = MOCK_USERS.find((u) => u.email === email.toLowerCase());
      if (!found) throw new Error("No mock account with that email. Try shaaf@example.com.");
      return finish(saveMock(found));
    }
    await apiPost("/auth/login", { email, password });
    const me = await getCurrentUser();
    if (!me) throw new Error("Login did not create a session.");
    return finish(me);
  }

  async function register(fullName: string, email: string, password: string): Promise<User> {
    if (USE_MOCK_AUTH) {
      return finish(saveMock({ id: 99, email, full_name: fullName, role: "student" }));
    }
    await apiPost("/auth/register", { full_name: fullName, email, password });
    return login(email, password);
  }

  async function logout() {
    if (USE_MOCK_AUTH) sessionStorage.removeItem(KEY);
    else await apiPost("/auth/logout");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, role: user?.role ?? null, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside RoleProvider");
  return value;
}

export const useRole = useAuth; // keeps your navbar working