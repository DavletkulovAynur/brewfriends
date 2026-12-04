import { describe, expect, it } from "vitest";
import {
  DEFAULT_MEETUP_INTENT,
  isMeetupIntent,
  MEETUP_INTENTS,
  MEETUP_INTENT_EMOJIS,
  MEETUP_INTENT_LABELS,
} from "./meetup-intent";

describe("meetup intents", () => {
  it("defines fifteen labeled vibes and an open default", () => {
    expect(MEETUP_INTENTS).toHaveLength(15);
    expect(Object.keys(MEETUP_INTENT_LABELS)).toHaveLength(15);
    expect(Object.keys(MEETUP_INTENT_EMOJIS)).toHaveLength(15);
    expect(DEFAULT_MEETUP_INTENT).toBe("open_to_new");
  });

  it("accepts supported vibes and rejects other values", () => {
    expect(isMeetupIntent("open_to_meet")).toBe(true);
    expect(isMeetupIntent("coffee_chat")).toBe(false);
    expect(isMeetupIntent("event_companion")).toBe(false);
    expect(isMeetupIntent("#fff")).toBe(false);
  });
});