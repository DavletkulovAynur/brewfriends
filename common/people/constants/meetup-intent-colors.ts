import type { MeetupIntent } from "@/domain/users/meetup-intent";

export const MEETUP_INTENT_COLORS: Record<MeetupIntent, string> = {
  open_to_meet: "#c68d40",
  want_to_chat: "#73848b",
  ready_to_meet: "#37565b",
  seeking_company: "#7a774a",
  need_alone_time: "#73848b",
  ready_to_help: "#c68d40",
  ready_to_listen: "#37565b",
  need_support: "#7a774a",
  open_to_new: "#c68d40",
  free_today: "#37565b",
  open_to_collaboration: "#73848b",
  expand_social_circle: "#7a774a",
  positive_mood: "#c68d40",
  recharging: "#73848b",
  do_not_disturb: "#37565b",
};

export const MEETUP_INTENT_SHORT_LABELS: Record<MeetupIntent, string> = {
  open_to_meet: "Открыт к знакомствам",
  want_to_chat: "Хочу пообщаться",
  ready_to_meet: "Готов встретиться",
  seeking_company: "Ищу компанию",
  need_alone_time: "Хочу побыть один",
  ready_to_help: "Готов помочь",
  ready_to_listen: "Готов выслушать",
  need_support: "Нужна поддержка",
  open_to_new: "Открыт к новому",
  free_today: "Свободен сегодня",
  open_to_collaboration: "Открыт к сотрудничеству",
  expand_social_circle: "Ищу новых друзей",
  positive_mood: "На позитиве",
  recharging: "Восстанавливаю силы",
  do_not_disturb: "Не беспокоить",
};