import { readFile } from "node:fs/promises";
import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

// Preview: node scripts/seed-cafes.mjs
// Insert missing cafes: node scripts/seed-cafes.mjs --apply
async function main() {
  const args = process.argv.slice(2);
  if (args.some((arg) => arg !== "--apply")) {
    throw new Error("Usage: node scripts/seed-cafes.mjs [--apply]");
  }
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");

  const cafes = JSON.parse(await readFile(new URL("./data/ufa-cafes.json", import.meta.url), "utf8"));
  const ids = new Set();
  for (const cafe of cafes) {
    if (
      !cafe.id || ids.has(cafe.id) || !cafe.name?.trim() || !cafe.address?.trim() ||
      !Number.isFinite(cafe.lat) || cafe.lat < 54 || cafe.lat > 55 ||
      !Number.isFinite(cafe.lng) || cafe.lng < 55 || cafe.lng > 57
    ) {
      throw new Error(`Invalid or duplicate cafe: ${cafe.id}`);
    }
    ids.add(cafe.id);
  }

  const sql = neon(process.env.DATABASE_URL);
  const existing = await sql.query("SELECT id, name, address FROM places WHERE type = 'cafe'");
  const normalize = (value) => value.trim().toLowerCase();
  const matches = (row, cafe) => row.id === cafe.id || (
    normalize(row.name) === normalize(cafe.name) && normalize(row.address) === normalize(cafe.address)
  );
  const missing = cafes.filter((cafe) => !existing.some((row) => matches(row, cafe)));

  if (!args.includes("--apply")) {
    console.log(JSON.stringify({ mode: "preview", total: existing.length, toInsert: missing.length, cafes: missing }, null, 2));
    return;
  }

  // A single atomic insert; existing rows are kept and repeated runs add no duplicates.
  const inserted = await sql.query(
    `INSERT INTO places (id, type, name, address, lat, lng)
     SELECT candidate.id, 'cafe', candidate.name, candidate.address, candidate.lat, candidate.lng
     FROM jsonb_to_recordset($1::jsonb)
       AS candidate(id text, name text, address text, lat real, lng real)
     WHERE NOT EXISTS (
       SELECT 1 FROM places existing
       WHERE existing.type = 'cafe'
         AND lower(trim(existing.name)) = lower(trim(candidate.name))
         AND lower(trim(existing.address)) = lower(trim(candidate.address))
     )
     ON CONFLICT (id) DO NOTHING
     RETURNING id, name, address, lat, lng`,
    [JSON.stringify(cafes)],
  );

  const saved = await sql.query("SELECT id, name, address, lat, lng FROM places WHERE type = 'cafe' ORDER BY name, address");
  for (const cafe of cafes) {
    const row = saved.find((item) => matches(item, cafe));
    if (!row || Math.abs(row.lat - cafe.lat) > 0.00001 || Math.abs(row.lng - cafe.lng) > 0.00001) {
      throw new Error(`Could not verify stored coordinates: ${cafe.id}`);
    }
  }
  console.log(JSON.stringify({ inserted: inserted.length, total: saved.length, verified: cafes.length, cafes: inserted }, null, 2));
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
