"use client";

import { useParams } from "next/navigation";
import { UserForm } from "@/components/user-form";

export default function Page() {
  const id = Number(useParams<{ id: string }>().id);
  return <UserForm id={id} />;
}