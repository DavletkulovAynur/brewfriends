export const MEETUP_INTENTS = [
  "open_to_meet",
  "want_to_chat",
  "ready_to_meet",
  "seeking_company",
  "need_alone_time",
  "ready_to_help",
  "ready_to_listen",
  "need_support",
  "open_to_new",
  "free_today",
  "open_to_collaboration",
  "expand_social_circle",
  "positive_mood",
  "recharging",
  "do_not_disturb",
] as const;

export type MeetupIntent = (typeof MEETUP_INTENTS)[number];

export const DEFAULT_MEETUP_INTENT: MeetupIntent = "open_to_new";

export const MEETUP_INTENT_LABELS: Record<MeetupIntent, string> = {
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
  expand_social_circle: "Хочу расширить круг общения",
  positive_mood: "На позитиве",
  recharging: "Восстанавливаю силы",
  do_not_disturb: "Не беспокоить",
};

export const MEETUP_INTENT_DESCRIPTIONS: Record<MeetupIntent, string> = {
  open_to_meet: "Знакомьтесь со мной",
  want_to_chat: "Напишите мне",
  ready_to_meet: "Можно предложить встречу",
  seeking_company: "Не хочу проводить время один",
  need_alone_time: "Нужно личное пространство",
  ready_to_help: "Ко мне можно обратиться",
  ready_to_listen: "Могу уделить внимание",
  need_support: "Хочу человеческого общения",
  open_to_new: "Предлагайте что-нибудь интересное",
  free_today: "У меня есть время",
  open_to_collaboration: "Готов к совместным проектам",
  expand_social_circle: "Ищу новых друзей",
  positive_mood: "Хочу делиться настроением",
  recharging: "Снижаю социальную активность",
  do_not_disturb: "Сейчас недоступен",
};

export const MEETUP_INTENT_EMOJIS: Record<MeetupIntent, string> = {
  open_to_meet: "👋",
  want_to_chat: "💬",
  ready_to_meet: "⚡",
  seeking_company: "👥",
  need_alone_time: "🌙",
  ready_to_help: "🤝",
  ready_to_listen: "👂",
  need_support: "🫂",
  open_to_new: "✨",
  free_today: "😎",
  open_to_collaboration: "💡",
  expand_social_circle: "🌱",
  positive_mood: "☀️",
  recharging: "🔋",
  do_not_disturb: "🔕",
};

export function isMeetupIntent(value: unknown): value is MeetupIntent {
  return MEETUP_INTENTS.some((intent) => intent === value);
}