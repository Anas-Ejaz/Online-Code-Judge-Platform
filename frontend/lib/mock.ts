import type { User } from "@/lib/api";

// Set to false once the backend auth routes work.
export const USE_MOCK_AUTH = true;

export const MOCK_USERS: User[] = [
  { id: 1, email: "shaaf@example.com", full_name: "Shaaf", role: "student" },
  { id: 2, email: "anas@example.com", full_name: "Anas", role: "teacher" },
  { id: 3, email: "admin@example.com", full_name: "Admin Bhai", role: "admin" },
];

export const NEXT_TEST = { title: "Arrays and Hashing", teacher: "Anas", starts: "Fri 18 Dec, 10:00", minutes: 60 };

export const STATS = [
  { label: "Problems solved", value: "14" },
  { label: "Submissions", value: "37" },
  { label: "Class rank", value: "4th" },
];

export const VERDICTS = [
  { id: 1, problem: "Two Sum", verdict: "Accepted", tests: "20 of 20" },
  { id: 2, problem: "Valid Parentheses", verdict: "Wrong answer", tests: "14 of 20" },
  { id: 3, problem: "Binary Search", verdict: "Time limit exceeded", tests: "9 of 15" },
];

export const UPCOMING = [
  { id: 1, title: "Stacks and Queues", teacher: "Umair", date: "Tue 22 Dec" },
  { id: 2, title: "Recursion Basics", teacher: "Anas", date: "Mon 28 Dec" },
];