UPDATE "users"
SET "meetup_intent" = CASE "meetup_intent"
  WHEN 'coffee_chat' THEN 'want_to_chat'
  WHEN 'book_chat' THEN 'open_to_new'
  WHEN 'series_chat' THEN 'want_to_chat'
  WHEN 'video_games' THEN 'seeking_company'
  WHEN 'learn_together' THEN 'open_to_new'
  WHEN 'just_browsing' THEN 'open_to_new'
END
WHERE "meetup_intent" IN (
  'coffee_chat',
  'book_chat',
  'series_chat',
  'video_games',
  'learn_together',
  'just_browsing'
);

ALTER TABLE "users"
ALTER COLUMN "meetup_intent" SET DEFAULT 'open_to_new';