"use client";

import { useQuery } from "@tanstack/react-query";
import type { Cafe } from "@/domain/cafes/cafe.types";

async function fetchCafes(signal: AbortSignal): Promise<Cafe[]> {
  const response = await fetch("/api/cafes", { signal, cache: "no-store" });
  if (!response.ok) throw new Error("Не удалось загрузить кофейни");

  const data = (await response.json()) as { cafes: Cafe[] };
  return data.cafes;
}

export function useCafesQuery() {
  return useQuery({
    queryKey: ["cafes"],
    queryFn: ({ signal }) => fetchCafes(signal),
  });
}
