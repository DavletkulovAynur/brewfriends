import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb, isDbConfigured, schema } from "@/lib/db";
import { isDatabasePlaceType } from "@/domain/places/place.types";

export async function GET(request: Request) {
  const type = new URL(request.url).searchParams.get("type");
  if (type !== null && !isDatabasePlaceType(type)) {
    return NextResponse.json({ error: "Неизвестный тип места" }, { status: 400 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ error: "Не удалось загрузить места" }, { status: 503 });
  }

  try {
    const places = await getDb()
      .select()
      .from(schema.places)
      .where(type === null ? undefined : eq(schema.places.type, type))
      .orderBy(asc(schema.places.name), asc(schema.places.address));
    return NextResponse.json({ places }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Не удалось загрузить места" }, { status: 500 });
  }
}
