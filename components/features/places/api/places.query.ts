"use client";

import { useQuery } from "@tanstack/react-query";
import type { CatalogPlace } from "@/domain/places/place.types";

async function fetchPlaces(signal: AbortSignal): Promise<CatalogPlace[]> {
  const response = await fetch("/api/places", { signal, cache: "no-store" });
  if (!response.ok) throw new Error("Не удалось загрузить места");
  const data = (await response.json()) as { places: CatalogPlace[] };
  return data.places;
}

export function usePlacesQuery() {
  return useQuery({
    queryKey: ["places"],
    queryFn: ({ signal }) => fetchPlaces(signal),
  });
}
