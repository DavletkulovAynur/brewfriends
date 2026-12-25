import { asc, eq } from "drizzle-orm";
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
        id: schema.places.id,
        name: schema.places.name,
        address: schema.places.address,
        lat: schema.places.lat,
        lng: schema.places.lng,
      })
      .from(schema.places)
      .where(eq(schema.places.type, "cafe"))
      .orderBy(asc(schema.places.name), asc(schema.places.address));

    return NextResponse.json({ cafes }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Не удалось загрузить кофейни" }, { status: 500 });
  }
}
