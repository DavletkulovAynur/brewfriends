"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Clock3, MapPin, Pencil, Plus, Settings, Star, Trash2 } from "lucide-react";
import {
    useDeleteEventMutation,
    useMyEventsQuery,
    useSetPrimaryEventMutation,
} from "@/components/features/events/api/events.query";
import { Button } from "@/components/ui/button";
import { EventConnectionsList } from "@/components/features/events/components/event-connections-list";
import { getTelegramInitData, getTelegramWebApp } from "@/lib/telegram";

export function MyEventsManager() {
    const router = useRouter();
    const eventsQuery = useMyEventsQuery();
    const setPrimary = useSetPrimaryEventMutation();
    const deleteEvent = useDeleteEventMutation();

    useEffect(() => {
        const backButton = getTelegramWebApp()?.BackButton;
        if (!backButton || !getTelegramInitData()) return;

        const goBack = () => router.push("/settings");
        backButton.show();
        backButton.onClick(goBack);

        return () => {
            backButton.offClick(goBack);
            backButton.hide();
        };
    }, [router]);

    function removeEvent(id: string) {
        if (!window.confirm("Удалить эту встречу?")) return;
        deleteEvent.mutate(id);
    }

    function formatEventTime(startsAt: string | null, startDate: string | null) {
        if (!startsAt) {
            return startDate
                ? new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short" })
                    .format(new Date(`${startDate}T12:00:00`))
                    .replace(".", "")
                : "Без даты";
        }

        const start = new Date(startsAt);
        const date = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short" })
            .format(start)
            .replace(".", "");
        const time = new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit" }).format(start);
        return `${date} · ${time}`;
    }

    function getEventEmoji(title: string, description: string) {
        const text = `${title} ${description}`.toLocaleLowerCase("ru-RU");
        if (/фильм|кино/.test(text)) return "🍿";
        if (/гонк|авто|машин|картинг/.test(text)) return "🏁";
        if (/кофе|кафе/.test(text)) return "☕️";
        if (/книг|чтен/.test(text)) return "📚";
        if (/театр|спектакл/.test(text)) return "🎭";
        if (/музык|концерт/.test(text)) return "🎸";
        if (/прогул|поход|парк/.test(text)) return "🌿";
        return "✨";
    }

    const events = eventsQuery.data ?? [];
    const undatedEventsCount = events.filter((event) => !event.startsAt && !event.startDate).length;
    const hasPrimaryEvent = events.some((event) => event.isPrimary);

    return (
        <section
            className="relative isolate flex flex-1 flex-col overflow-hidden  px-5 py-6 sm:px-7 sm:py-8"
            aria-busy={eventsQuery.isLoading}
        >
            <div className="relative z-10 flex flex-1 flex-col">
                <header className="flex flex-col gap-6">
                    <div className="flex items-center justify-between gap-3">
                        <h2 className="text-3xl font-bold tracking-normal text-[#11172c] sm:text-4xl">Мои события</h2>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <span className="inline-flex h-11 items-center gap-2 rounded-full bg-[#0868f7] px-4 text-sm font-semibold text-white shadow-[0_7px_18px_rgba(8,104,247,0.2)]">
                            <Clock3 aria-hidden="true" className="size-5" />
                            Без даты
                            <span className="grid size-7 place-items-center rounded-full bg-white text-sm font-bold text-[#0868f7]">{undatedEventsCount}</span>
                        </span>
                        <span className="inline-flex h-11 items-center gap-2 rounded-full bg-white/85 px-4 text-sm font-semibold text-[#5b6b91] shadow-[0_5px_16px_rgba(67,100,170,0.08)]">
                            <Star aria-hidden="true" className="size-5 fill-[#f56c68] text-[#f56c68]" />
                            Главная встреча
                            {hasPrimaryEvent ? <span className="sr-only">выбрана</span> : null}
                        </span>
                    </div>
                </header>

                {eventsQuery.error ? <p role="alert" className="mt-5 text-sm text-destructive">{eventsQuery.error.message}</p> : null}
                {setPrimary.error ? <p role="alert" className="mt-3 text-sm text-destructive">{setPrimary.error.message}</p> : null}
                {deleteEvent.error ? <p role="alert" className="mt-3 text-sm text-destructive">{deleteEvent.error.message}</p> : null}

                {eventsQuery.isLoading ? (
                    <p className="mt-8 text-sm text-[#687797]">Загружаем встречи...</p>
                ) : events.length ? (
                    <ul className="mt-8 flex flex-col gap-6">
                        {events.map((event) => (
                            <li key={event.id} className="rounded-[26px] border border-white bg-white/90 p-5 text-[#141a30] shadow-[0_8px_24px_rgba(51,85,157,0.12)] sm:p-6">
                                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:gap-5">
                                    <div className="min-w-0">
                                        <span className="inline-flex h-9 max-w-full items-center gap-2 rounded-full bg-[#e8f0ff] px-3.5 text-sm font-semibold text-[#0868f7]">
                                            <Clock3 aria-hidden="true" className="size-5 shrink-0" />
                                            <span className="truncate">{formatEventTime(event.startsAt, event.startDate ?? null)}</span>
                                        </span>
                                        <div className="mt-4 flex flex-wrap items-center gap-2">
                                            <h3 className="break-words text-xl font-bold leading-tight text-[#11172c] sm:text-2xl">{event.title}</h3>
                                            {event.isPrimary ? <Star aria-label="Главная встреча" className="size-5 shrink-0 fill-[#f56c68] text-[#f56c68]" /> : null}
                                        </div>
                                        {event.description ? (
                                            <p className="mt-2 line-clamp-3 whitespace-pre-line text-base leading-snug text-[#65749a]">{event.description}</p>
                                        ) : null}
                                        <p className="mt-3 flex min-w-0 items-start gap-2 text-sm leading-snug text-[#65749a] sm:text-base">
                                            <MapPin aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-[#4f628e]" />
                                            <span className="break-words">{event.location || "Место пока не указано"}</span>
                                        </p>
                                    </div>
                                    <span aria-hidden="true" className="grid size-[76px] shrink-0 place-items-center rounded-full bg-[#e8f0ff] text-[52px] leading-none sm:size-32 sm:text-[82px]">
                                        {getEventEmoji(event.title, event.description)}
                                    </span>
                                </div>

                                <div className="my-4 border-t border-[#e5ebf7] sm:my-5" />

                                <div className="flex flex-wrap items-center gap-2">
                                    {!event.isPrimary ? (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            disabled={setPrimary.isPending}
                                            onClick={() => setPrimary.mutate(event.id)}
                                            className="h-11 rounded-full border-[#b8d2ff] bg-white px-4 text-sm text-[#0868f7] hover:bg-[#eef5ff] hover:text-[#0868f7]"
                                        >
                                            <Star aria-hidden="true" /> <span>Сделать главной</span>
                                        </Button>
                                    ) : null}
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={() => router.push(`/events/${encodeURIComponent(event.id)}/edit`)}
                                        className="h-11 rounded-full bg-[#edf3ff] px-4 text-sm text-[#0868f7] hover:bg-[#e2ecff] hover:text-[#0868f7]"
                                    >
                                        <Pencil aria-hidden="true" /> <span>Редактировать</span>
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        onClick={() => removeEvent(event.id)}
                                        disabled={deleteEvent.isPending}
                                        className="h-11 rounded-full bg-[#fff0f2] px-4 text-sm text-[#e34858] hover:bg-[#ffe3e7] hover:text-[#d9384a]"
                                    >
                                        <Trash2 aria-hidden="true" /> <span>Удалить</span>
                                    </Button>
                                </div>
                                <EventConnectionsList eventId={event.id} count={event.connectionsCount ?? 0} />
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="mt-8 rounded-[26px] border border-white bg-white/75 px-5 py-10 text-center shadow-[0_8px_24px_rgba(51,85,157,0.08)]">
                        <span aria-hidden="true" className="text-5xl">🎈</span>
                        <p className="mt-4 text-base font-semibold text-[#273657]">Пока нет опубликованных встреч</p>
                        <p className="mt-1 text-sm text-[#687797]">Создайте событие и пригласите людей присоединиться</p>
                    </div>
                )}

                <Button
                    type="button"
                    size="xl"
                    onClick={() => router.push("/events/create")}
                    className="mx-auto mt-auto min-h-14 w-full max-w-[290px] rounded-full bg-[#0868f7] text-base text-white shadow-[0_9px_22px_rgba(8,104,247,0.25)] hover:bg-[#075ce0] sm:mt-auto sm:text-lg"
                >
                    <Plus aria-hidden="true" className="size-6" /> Добавить событие
                </Button>
            </div>
        </section>
    );
}