import { sql } from "drizzle-orm";
import { MEETUP_INTENTS } from "@/domain/users/meetup-intent";
import { DATABASE_PLACE_TYPES } from "@/domain/places/place.types";
import {
  boolean,
  check,
  date,
  integer,
  pgTable,
  real,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const users = pgTable(
  "users",
  {
    id: text("id").primaryKey(),
    telegramId: text("telegram_id").notNull(),
    telegramUsername: text("telegram_username"),
    avatarUrl: text("avatar_url"),
    meetupIntent: text("meetup_intent", { enum: MEETUP_INTENTS })
      .notNull()
      .default("open_to_new"),
    name: text("name").notNull(),
    profileName: text("profile_name"),
    status: text("status").notNull().default(""),
    profileVisibility: text("profile_visibility", {
      enum: ["everyone", "selected"],
    })
      .notNull()
      .default("everyone"),
    visibleToUserIds: text("visible_to_user_ids").array().notNull().default([]),
    bio: text("bio"),
    interests: text("interests").array().notNull().default([]),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [uniqueIndex("users_telegram_id_idx").on(table.telegramId)],
);

export type DbUser = typeof users.$inferSelect;

export const events = pgTable("events", {
  id: text("id")
    .primaryKey()
    .default(sql`gen_random_uuid()::text`),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  location: text("location").notNull(),
  startsAt: timestamp("starts_at", { withTimezone: true }),
  endsAt: timestamp("ends_at", { withTimezone: true }),
  imageUrl: text("image_url"),
  videoUrl: text("video_url"),
  color: text("color", { enum: ["amber", "sky", "rose"] })
    .notNull()
    .default("amber"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type DbEvent = typeof events.$inferSelect;

export const eventPosts = pgTable("event_posts", {
  id: text("id")
    .primaryKey()
    .default(sql`gen_random_uuid()::text`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  location: text("location").notNull().default("Место пока не указано"),
  priceType: text("price_type", { enum: ["free", "paid"] })
    .notNull()
    .default("free"),
  priceAmount: integer("price_amount"),
  startsAt: timestamp("starts_at", { withTimezone: true }),
  startDate: date("start_date"),
  durationMinutes: integer("duration_minutes"),
  isPrimary: boolean("is_primary").notNull().default(false),
  creatorId: text("creator_id").references(() => users.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type DbEventPost = typeof eventPosts.$inferSelect;

export const eventConnections = pgTable(
  "event_connections",
  {
    id: text("id")
      .primaryKey()
      .default(sql`gen_random_uuid()::text`),
    eventPostId: text("event_post_id")
      .notNull()
      .references(() => eventPosts.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("event_connections_post_user_idx").on(
      table.eventPostId,
      table.userId,
    ),
  ],
);

export const userInterests = pgTable("user_interests", {
  id: text("id")
    .primaryKey()
    .default(sql`gen_random_uuid()::text`),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  activity: text("activity").notNull(),
  description: text("description"),
  participation: text("participation", {
    enum: ["looking_for_company", "looking_for_teacher", "want_to_try", "can_teach"],
  })
    .notNull()
    .default("looking_for_company"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type DbUserInterest = typeof userInterests.$inferSelect;

export const cafes = pgTable("cafes", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  address: text("address").notNull(),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
});

export type DbCafe = typeof cafes.$inferSelect;

export const places = pgTable("places", {
  id: text("id").primaryKey(),
  type: text("type", { enum: DATABASE_PLACE_TYPES }).notNull(),
  name: text("name").notNull(),
  address: text("address").notNull(),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
}, (table) => [
  check("places_type_check", sql`${table.type} in ('cafe', 'coworking', 'anticafe', 'library')`),
]);

export type DbPlace = typeof places.$inferSelect;

export const peopleSuggestions = pgTable("people_suggestions", {
  id: text("id")
    .primaryKey()
    .default(sql`gen_random_uuid()::text`),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  message: text("message").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type DbPeopleSuggestion = typeof peopleSuggestions.$inferSelect;
