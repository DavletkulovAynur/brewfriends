import { describe, expect, it } from "vitest";
import type { User } from "@/domain/users/user.types";
import {
  toProfileFormState,
  toProfileUpdatePayload,
} from "./profile-form-state";

describe("profile form state", () => {
  it("treats a selected audience as not visible in the toggle", () => {
    const user: User = {
      id: "user-1",
      name: "Aynur",
      status: "Coffee",
      visibility: "selected",
      visibleToUserIds: ["user-2"],
      interests: [],
      meetupIntent: "want_to_chat",
    };

    expect(toProfileFormState(user).isVisible).toBe(false);
    expect(toProfileFormState(user).meetupIntent).toBe("want_to_chat");
  });

  it("hides the profile from everyone when the toggle is off", () => {
    expect(
      toProfileUpdatePayload({
        name: "Aynur",
        status: "Coffee",
        isVisible: false,
        meetupIntent: "want_to_chat",
      }),
    ).toEqual({
      status: "Coffee",
      visibility: "selected",
      visibleToUserIds: [],
      meetupIntent: "want_to_chat",
    });
  });

  it("makes the profile visible to everyone when the toggle is on", () => {
    expect(
      toProfileUpdatePayload({
        name: "Aynur",
        status: "Coffee",
        isVisible: true,
        meetupIntent: "open_to_meet",
      }),
    ).toEqual({
      status: "Coffee",
      visibility: "everyone",
      visibleToUserIds: [],
      meetupIntent: "open_to_meet",
    });
  });
});