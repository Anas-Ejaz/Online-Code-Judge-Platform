import { apiGet, apiPost } from "@/lib/api";
import { USE_MOCK_AUTH } from "@/lib/mock";

const USE_MOCK = USE_MOCK_AUTH; // one switch for the whole app

export type Language = "python" | "cpp";
export interface Test { id: number; title: string; teacher: string; starts: string; minutes: number; status: "upcoming" | "open" | "closed" }
export interface Problem { id: number; title: string; statement: string; examples: { input: string; output: string }[]; starter_code: Record<Language, string>; status: "todo" | "attempted" | "solved" }
export interface Submission { id: number; state: "queued" | "running" | "finished"; verdict?: string; passed?: number; total?: number; output?: string }
export interface Result { problem: string; verdict: string; score: number; ai_feedback: string; teacher_feedback: string }
export interface Results { released: boolean; final_score: number; items: Result[]; standings: { rank: number; name: string; score: number }[] }
export interface Dashboard { solved: number; submissions: number; rank: number; verdicts: { id: number; problem: string; verdict: string; passed: number; total: number }[] }

const TESTS: Test[] = [
  { id: 1, title: "Arrays and Hashing", teacher: "Anas", starts: "Thu 17 Dec, 10:00", minutes: 60, status: "open" },
  { id: 2, title: "Stacks and Queues", teacher: "Umair", starts: "Tue 22 Dec, 10:00", minutes: 45, status: "upcoming" },
];
const PROBLEMS: Problem[] = [
  { id: 1, title: "Two Sum", statement: "Read n numbers and a target. Print the indices of the two numbers that add up to the target.", examples: [{ input: "4\n2 7 11 15\n9", output: "0 1" }], starter_code: { python: "# write your solution\n", cpp: "#include <iostream>\nint main() {}\n" }, status: "todo" },
];
const DASHBOARD: Dashboard = { solved: 14, submissions: 37, rank: 4, verdicts: [{ id: 1, problem: "Two Sum", verdict: "Accepted", passed: 20, total: 20 }] };
const RESULTS: Results = {
  released: true, final_score: 85,
  items: [{ problem: "Two Sum", verdict: "Accepted", score: 85, ai_feedback: "Clear solution. Name variables better.", teacher_feedback: "Good work." }],
  standings: [{ rank: 1, name: "Umair", score: 92 }, { rank: 2, name: "Shaaf", score: 85 }],
};

function call<T>(mock: T, real: () => Promise<T>): Promise<T> {
  return USE_MOCK ? Promise.resolve(mock) : real();
}

// Change these paths to match your backend.
export const getDashboard = () => call(DASHBOARD, () => apiGet("/student/dashboard"));
export const getTests = () => call(TESTS, () => apiGet("/student/tests"));
export const getTest = (id: number) => call(TESTS.find((t) => t.id === id)!, () => apiGet(`/student/tests/${id}`));
export const getProblems = (testId: number) => call(PROBLEMS, () => apiGet(`/student/tests/${testId}/problems`));
export const getResults = () => call(RESULTS, () => apiGet("/student/results"));

export async function joinTest(code: string): Promise<Test> {
  if (!USE_MOCK) return apiPost("/student/tests/join", { access_code: code });
  if (code !== "DSA101") throw new Error("That code doesn’t match a test.");
  return TESTS[0];
}

export interface Attempt { test_id: number; problem_id: number; language: Language; code: string; mode: "run" | "submit"; custom_input?: string }

let mockMode: Attempt["mode"] = "run";

export function createSubmission(attempt: Attempt): Promise<Submission> {
  mockMode = attempt.mode;
  return call<Submission>({ id: 1, state: "queued" }, () => apiPost("/submissions", attempt));
}

export function getSubmission(id: number): Promise<Submission> {
  const mock: Submission = mockMode === "run"
    ? { id, state: "finished", verdict: "Mock run", output: "No code was executed." }
    : { id, state: "finished", verdict: "Mock: wrong answer", passed: 14, total: 20 };
  return call(mock, () => apiGet(`/submissions/${id}`));
}