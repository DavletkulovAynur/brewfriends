import { readFile } from "node:fs/promises";
import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

// Preview: node scripts/seed-places.mjs
// Insert missing places: node scripts/seed-places.mjs --apply
async function main() {
  const args = process.argv.slice(2);
  if (args.some((arg) => arg !== "--apply")) {
    throw new Error("Usage: node scripts/seed-places.mjs [--apply]");
  }
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");

  const places = JSON.parse(await readFile(new URL("./data/ufa-places.json", import.meta.url), "utf8"));
  const ids = new Set();
  for (const place of places) {
    if (
      !place.id || ids.has(place.id) || !place.name?.trim() || !place.address?.trim() ||
      !["coworking", "anticafe", "library"].includes(place.type) ||
      !Number.isFinite(place.lat) || place.lat < 54 || place.lat > 55 ||
      !Number.isFinite(place.lng) || place.lng < 55 || place.lng > 57
    ) {
      throw new Error(`Invalid or duplicate place: ${place.id}`);
    }
    ids.add(place.id);
  }

  const sql = neon(process.env.DATABASE_URL);
  const existing = await sql.query("SELECT id, type, name, address FROM places");
  const normalize = (value) => value.trim().toLowerCase();
  const matches = (row, place) => row.id === place.id || (
    row.type === place.type && normalize(row.name) === normalize(place.name) &&
    normalize(row.address) === normalize(place.address)
  );
  const missing = places.filter((place) => !existing.some((row) => matches(row, place)));

  if (!args.includes("--apply")) {
    console.log(JSON.stringify({ mode: "preview", total: existing.length, toInsert: missing.length, places: missing }, null, 2));
    return;
  }

  const inserted = await sql.query(
    `INSERT INTO places (id, type, name, address, lat, lng)
     SELECT candidate.id, candidate.type, candidate.name, candidate.address, candidate.lat, candidate.lng
     FROM jsonb_to_recordset($1::jsonb)
       AS candidate(id text, type text, name text, address text, lat real, lng real)
     WHERE NOT EXISTS (
       SELECT 1 FROM places existing
       WHERE existing.type = candidate.type
         AND lower(trim(existing.name)) = lower(trim(candidate.name))
         AND lower(trim(existing.address)) = lower(trim(candidate.address))
     )
     ON CONFLICT (id) DO NOTHING
     RETURNING id, type, name, address, lat, lng`,
    [JSON.stringify(places)],
  );

  const saved = await sql.query("SELECT id, type, name, address, lat, lng FROM places ORDER BY type, name, address");
  for (const place of places) {
    const row = saved.find((item) => matches(item, place));
    if (!row || row.type !== place.type || row.name !== place.name || row.address !== place.address ||
      Math.abs(row.lat - place.lat) > 0.00001 || Math.abs(row.lng - place.lng) > 0.00001) {
      throw new Error(`Could not verify stored place: ${place.id}`);
    }
  }
  console.log(JSON.stringify({ inserted: inserted.length, total: saved.length, verified: places.length, places: inserted }, null, 2));
}

main().catch((error) => {
  let message = String(error.message);
  if (process.env.DATABASE_URL) {
    const url = new URL(process.env.DATABASE_URL);
    for (const secret of [process.env.DATABASE_URL, url.username, url.password, decodeURIComponent(url.password)]) {
      if (secret) message = message.replaceAll(secret, "[redacted]");
    }
  }
  console.error(message);
  process.exitCode = 1;
});
