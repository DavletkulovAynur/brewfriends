import type { User } from "@/domain/users/user.types";
import type { UserInterest } from "@/domain/users/profile.types";

const globalStore = globalThis as typeof globalThis & {
  __budemMemory?: {
    users: Map<string, User>;
    usersByTelegramId: Map<string, string>;
    interests: Map<string, UserInterest>;
  };
};

function store() {
  if (!globalStore.__budemMemory) {
    globalStore.__budemMemory = {
      users: new Map(),
      usersByTelegramId: new Map(),
      interests: new Map(),
    };
  }
  return globalStore.__budemMemory;
}

export const memoryStore = {
  getUsers() {
    return store().users;
  },
  getUsersByTelegramId() {
    return store().usersByTelegramId;
  },
  getInterests() {
    return store().interests;
  },
};
