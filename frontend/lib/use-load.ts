"use client";

import { useEffect, useState } from "react";

export function useLoad<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    load().then(setData).catch((e: Error) => setError(e.message));
  }, [load]);

  return { data, error };
}