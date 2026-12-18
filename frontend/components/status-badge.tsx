import type { ProblemStatus } from "@/lib/teacher-api";

const STYLE: Record<ProblemStatus, string> = {
  published: "bg-lime text-coal",
  draft: "bg-edge text-coal",
  invalid: "bg-red-100 text-red-700",
};

export function StatusBadge({ status }: { status: ProblemStatus }) {
  return <span className={`rounded-full px-3 py-1 text-sm font-bold capitalize ${STYLE[status]}`}>{status}</span>;
}