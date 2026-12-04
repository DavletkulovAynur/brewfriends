import { Home, Map, UserRound } from "lucide-react";
import type { NavigationItem } from "@/common/navigation/types/navigation.types";

export const NAV_ITEMS: NavigationItem[] = [
  { href: "/home", label: "Дом", icon: Home },
  { href: "/people", label: "Карта", icon: Map },
  { href: "/settings", label: "Профиль", icon: UserRound },
];