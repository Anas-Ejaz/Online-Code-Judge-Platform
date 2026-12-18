import { apiGet, apiPatch, apiPost } from "@/lib/api";
import { USE_MOCK_AUTH } from "@/lib/mock";
import type { Language } from "@/lib/student-api";

const USE_MOCK = USE_MOCK_AUTH;

export type ProblemStatus = "draft" | "published" | "invalid";
export type Comparison = "exact" | "ignore_whitespace" | "float";

export interface TestCase { id: number; input: string; output: string; hidden: boolean }
export interface TeacherProblem {
  id: number; title: string; status: ProblemStatus; statement: string;
  time_limit_ms: number; memory_mb: number; marks: number; comparison: Comparison;
  starter_code: Record<Language, string>;
  reference_language: Language; reference_solution: string;
  tests: TestCase[];
}
export interface PublishResult { ok: boolean; message: string; failed_test?: number }
export interface TeacherTest {
  id: number; title: string; opens: string; closes: string; minutes: number;
  languages: Language[]; submission_limit: number; scoring: "best" | "last";
  access_code: string; problem_ids: number[]; student_ids: number[]; released: boolean;
}
export type NewTest = Omit<TeacherTest, "id" | "released">;
export interface Student { id: number; name: string }
export interface TeacherSubmission {
  id: number; test_id: number; student: string; problem: string; verdict: string;
  passed: number; total: number; code: string; ai_review: string; score: number; feedback: string;
}
export interface Standing { rank: number; name: string; score: number }
export interface TeacherDashboard { published: number; drafts: number; open_tests: number; to_review: number; recent: TeacherSubmission[] }

export function blankProblem(): TeacherProblem {
  return {
    id: 0, title: "", status: "draft", statement: "", time_limit_ms: 2000, memory_mb: 256, marks: 10,
    comparison: "ignore_whitespace", starter_code: { python: "", cpp: "" },
    reference_language: "python", reference_solution: "", tests: [],
  };
}

// ---------- mock data (in memory, resets on reload) ----------
const problems: TeacherProblem[] = [
  {
    ...blankProblem(), id: 1, title: "Two Sum", status: "published", marks: 20,
    statement: "# Two Sum\n\nRead `n` numbers and a target. Print the two indices that add up to the target.",
    starter_code: { python: "# write your solution\n", cpp: "#include <iostream>\nint main() {}\n" },
    reference_solution: "n = int(input())\nnums = list(map(int, input().split()))\ntarget = int(input())\nseen = {}\nfor i, x in enumerate(nums):\n    if target - x in seen:\n        print(seen[target - x], i)\n        break\n    seen[x] = i\n",
    tests: [
      { id: 1, input: "4\n2 7 11 15\n9", output: "0 1", hidden: false },
      { id: 2, input: "3\n3 2 4\n6", output: "1 2", hidden: true },
    ],
  },
  { ...blankProblem(), id: 2, title: "Valid Parentheses", status: "draft", statement: "Check if brackets are balanced." },
  { ...blankProblem(), id: 3, title: "Binary Search", status: "invalid", statement: "Find a value in a sorted list." },
];
const tests: TeacherTest[] = [
  { id: 1, title: "Arrays and Hashing", opens: "2026-12-18T10:00", closes: "2026-12-18T11:00", minutes: 60, languages: ["python", "cpp"], submission_limit: 10, scoring: "best", access_code: "DSA101", problem_ids: [1], student_ids: [1, 2, 3], released: false },
];
const students: Student[] = [
  { id: 1, name: "Shaaf" }, { id: 2, name: "Fateh" }, { id: 3, name: "Umair" }, { id: 4, name: "Anas" },
];
const submissions: TeacherSubmission[] = [
  { id: 1, test_id: 1, student: "Shaaf", problem: "Two Sum", verdict: "Accepted", passed: 20, total: 20, code: "print('mock code')", ai_review: "Clear and correct. Consider clearer variable names.", score: 20, feedback: "" },
  { id: 2, test_id: 1, student: "Fateh", problem: "Two Sum", verdict: "Wrong answer", passed: 14, total: 20, code: "print('mock code')", ai_review: "Fails when the same number appears twice.", score: 14, feedback: "" },
  { id: 3, test_id: 1, student: "Umair", problem: "Two Sum", verdict: "Time limit exceeded", passed: 9, total: 20, code: "print('mock code')", ai_review: "Nested loops are O(n²). Try a hash map.", score: 9, feedback: "" },
];

function call<T>(mock: () => T, real: () => Promise<T>): Promise<T> {
  return USE_MOCK ? Promise.resolve(structuredClone(mock())) : real();
}

// ---------- API (change the paths to match your backend) ----------
export const getTeacherDashboard = () =>
  call<TeacherDashboard>(
    () => ({
      published: problems.filter((p) => p.status === "published").length,
      drafts: problems.filter((p) => p.status !== "published").length,
      open_tests: tests.filter((t) => !t.released).length,
      to_review: submissions.length,
      recent: submissions,
    }),
    () => apiGet("/teacher/dashboard"),
  );

export const listProblems = () => call(() => problems, () => apiGet<TeacherProblem[]>("/teacher/problems"));

export const getProblem = (id: number) =>
  id === 0 ? Promise.resolve(blankProblem()) : call(() => problems.find((p) => p.id === id)!, () => apiGet<TeacherProblem>(`/teacher/problems/${id}`));

export function saveProblem(p: TeacherProblem): Promise<TeacherProblem> {
  if (!USE_MOCK) return p.id === 0 ? apiPost("/teacher/problems", p) : apiPatch(`/teacher/problems/${p.id}`, p);
  const saved = { ...p, id: p.id || Math.max(0, ...problems.map((x) => x.id)) + 1 };
  const index = problems.findIndex((x) => x.id === saved.id);
  if (index >= 0) problems[index] = saved;
  else problems.push(saved);
  return Promise.resolve(structuredClone(saved));
}

export function publishProblem(id: number): Promise<PublishResult> {
  if (!USE_MOCK) return apiPost(`/teacher/problems/${id}/publish`);
  const p = problems.find((x) => x.id === id)!;
  if (!p.reference_solution.trim()) return Promise.resolve({ ok: false, message: "Upload a reference solution first." });
  if (!p.tests.some((t) => t.hidden)) return Promise.resolve({ ok: false, message: "Add at least one hidden test." });
  p.status = "published";
  return Promise.resolve({ ok: true, message: `The reference solution passed all ${p.tests.length} tests. Problem published.` });
}

export const listTests = () => call(() => tests, () => apiGet<TeacherTest[]>("/teacher/tests"));
export const getTeacherTest = (id: number) => call(() => tests.find((t) => t.id === id)!, () => apiGet<TeacherTest>(`/teacher/tests/${id}`));
export const listStudents = () => call(() => students, () => apiGet<Student[]>("/teacher/students"));

export function createTest(t: NewTest): Promise<TeacherTest> {
  if (!USE_MOCK) return apiPost("/teacher/tests", t);
  const created = { ...t, id: Math.max(0, ...tests.map((x) => x.id)) + 1, released: false };
  tests.push(created);
  return Promise.resolve(structuredClone(created));
}

export const listSubmissions = (testId: number) =>
  call(() => submissions.filter((s) => s.test_id === testId), () => apiGet<TeacherSubmission[]>(`/teacher/tests/${testId}/submissions`));

export function rejudge(id: number): Promise<void> {
  return USE_MOCK ? Promise.resolve() : apiPost(`/teacher/submissions/${id}/rejudge`);
}

export function overrideScore(id: number, score: number, feedback: string): Promise<void> {
  if (!USE_MOCK) return apiPost(`/teacher/submissions/${id}/override`, { score, feedback });
  const s = submissions.find((x) => x.id === id)!;
  s.score = score;
  s.feedback = feedback;
  return Promise.resolve();
}

export function releaseResults(testId: number): Promise<void> {
  if (!USE_MOCK) return apiPost(`/teacher/tests/${testId}/release`);
  tests.find((t) => t.id === testId)!.released = true;
  return Promise.resolve();
}

export const getStandings = (testId: number) =>
  call<Standing[]>(
    () => [...submissions].sort((a, b) => b.score - a.score).map((s, i) => ({ rank: i + 1, name: s.student, score: s.score })),
    () => apiGet(`/teacher/tests/${testId}/standings`),
  );