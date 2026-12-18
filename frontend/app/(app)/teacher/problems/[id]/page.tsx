"use client";

import { useParams } from "next/navigation";
import { ProblemForm } from "@/components/problem-form";

export default function Page() {
  const id = Number(useParams<{ id: string }>().id);
  return <ProblemForm id={id} />;
}