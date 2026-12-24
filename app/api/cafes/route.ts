import { asc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb, isDbConfigured, schema } from "@/lib/db";
import type { Cafe } from "@/domain/cafes/cafe.types";

export async function GET() {
  if (!isDbConfigured()) {
    return NextResponse.json({ error: "Не удалось загрузить кофейни" }, { status: 503 });
  }

  try {
    const cafes: Cafe[] = await getDb()
      .select({
        id: schema.cafes.id,
        name: schema.cafes.name,
        address: schema.cafes.address,
        lat: schema.cafes.lat,
        lng: schema.cafes.lng,
      })
      .from(schema.cafes)
      .orderBy(asc(schema.cafes.name), asc(schema.cafes.address));

    return NextResponse.json({ cafes }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Не удалось загрузить кофейни" }, { status: 500 });
  }
}
