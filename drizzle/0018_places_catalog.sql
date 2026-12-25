CREATE TABLE "places" (
	"id" text PRIMARY KEY NOT NULL,
	"type" text NOT NULL,
	"name" text NOT NULL,
	"address" text NOT NULL,
	"lat" real NOT NULL,
	"lng" real NOT NULL,
	CONSTRAINT "places_type_check" CHECK ("places"."type" in ('cafe', 'coworking', 'anticafe', 'library'))
);
--> statement-breakpoint
INSERT INTO "places" ("id", "type", "name", "address", "lat", "lng")
SELECT "id", 'cafe', "name", "address", "lat", "lng" FROM "cafes"
ON CONFLICT ("id") DO NOTHING;
