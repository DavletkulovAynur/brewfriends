import { access, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

// Preview: npm run db:seed
// Replace the first three legacy seeds: npm run db:seed -- --apply
// Dates and descriptions are editorial examples for this project,
// not a verified venue schedule. Times include Ufa's UTC+5 offset.
const legacyIds = ["seed-1", "seed-2", "seed-3"];

async function main() {
  const args = process.argv.slice(2);
  if (args.some((arg) => arg !== "--apply")) {
    throw new Error("Usage: node scripts/seed-events.mjs [--apply]");
  }
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");

  const events = JSON.parse(await readFile(new URL("./data/ufa-events.json", import.meta.url), "utf8"));
  const ids = new Set();
  for (const event of events) {
    const start = Date.parse(event.startsAt);
    const end = Date.parse(event.endsAt);
    if (
      !event.id || event.id.startsWith("seed-") || ids.has(event.id) ||
      !event.title?.trim() || !event.description?.trim() || !event.placeId ||
      !Number.isFinite(start) || !Number.isFinite(end) || end <= start ||
      !/([+-]\d{2}:\d{2}|Z)$/.test(event.startsAt) ||
      !/([+-]\d{2}:\d{2}|Z)$/.test(event.endsAt) ||
      !event.imageUrl?.startsWith("/events/covers/") ||
      event.imageUrl.includes("..") || !["amber", "sky", "rose"].includes(event.color)
    ) {
      throw new Error(`Invalid or duplicate event: ${event.id}`);
    }
    ids.add(event.id);
    await access(new URL(`../public${event.imageUrl}`, import.meta.url));
  }

  const sql = neon(process.env.DATABASE_URL);
  const places = await sql.query(
    "SELECT id, name, address FROM places WHERE id = ANY($1::text[])",
    [events.map((event) => event.placeId)],
  );
  const records = events.map((event) => {
    const place = places.find((row) => row.id === event.placeId);
    if (!place) throw new Error(`Place not found: ${event.placeId}`);
    return {
      id: event.id,
      title: event.title,
      description: event.description,
      location: `${place.name}, ${place.address}`,
      starts_at: new Date(event.startsAt).toISOString(),
      ends_at: new Date(event.endsAt).toISOString(),
      image_url: event.imageUrl,
      video_url: null,
      color: event.color,
    };
  });
  const before = await sql.query(
    "SELECT * FROM events WHERE id = ANY($1::text[]) ORDER BY id",
    [[...legacyIds, ...ids]],
  );

  if (!args.includes("--apply")) {
    console.log(JSON.stringify({
      mode: "preview",
      toDelete: before.filter((row) => legacyIds.includes(row.id)).map((row) => ({ id: row.id, title: row.title })),
      toUpsert: records,
    }, null, 2));
    return;
  }

  const backupDirectory = await mkdtemp(join(tmpdir(), "budem-events-"));
  const backupPath = join(backupDirectory, "before.json");
  await writeFile(backupPath, JSON.stringify(before, null, 2), { mode: 0o600 });

  // Commit together. Other events and user-created event_posts stay untouched.
  // Re-running updates these three records without duplicates.
  const [removed, saved] = await sql.transaction([
    sql.query("DELETE FROM events WHERE id = ANY($1::text[]) RETURNING id", [legacyIds]),
    sql.query(
      `INSERT INTO events (id, title, description, location, starts_at, ends_at, image_url, video_url, color)
       SELECT id, title, description, location, starts_at, ends_at, image_url, video_url, color
       FROM jsonb_to_recordset($1::jsonb) AS event(
         id text, title text, description text, location text,
         starts_at timestamptz, ends_at timestamptz,
         image_url text, video_url text, color text
       )
       ON CONFLICT (id) DO UPDATE SET
         title = EXCLUDED.title,
         description = EXCLUDED.description,
         location = EXCLUDED.location,
         starts_at = EXCLUDED.starts_at,
         ends_at = EXCLUDED.ends_at,
         image_url = EXCLUDED.image_url,
         video_url = EXCLUDED.video_url,
         color = EXCLUDED.color
       RETURNING id, title, location, starts_at, ends_at, image_url, video_url`,
      [JSON.stringify(records)],
    ),
  ]);
  console.log(JSON.stringify({ deleted: removed.length, saved: saved.length, backupPath, events: saved }, null, 2));
}

main().catch((error) => {
  let message = String(error.message);
  const connectionString = process.env.DATABASE_URL;
  if (connectionString) {
    message = message.replaceAll(connectionString, "[redacted]");
    try {
      const url = new URL(connectionString);
      for (const secret of [url.username, url.password, decodeURIComponent(url.password)]) {
        if (secret) message = message.replaceAll(secret, "[redacted]");
      }
    } catch { /* Invalid connection strings should not expose credentials. */ }
  }
  console.error(message);
  process.exitCode = 1;
});
