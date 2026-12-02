"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock3, MapPin, Pencil, Plus, Star, Ticket, Timer, Trash2 } from "lucide-react";
import {
    useDeleteEventMutation,
    useMyEventsQuery,
    useSetPrimaryEventMutation,
} from "@/components/features/events/api/events.query";
import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { EventConnectionsList } from "@/components/features/events/components/event-connections-list";
import type { Event } from "@/domain/events/event.types";
import { getTelegramInitData, getTelegramWebApp } from "@/lib/telegram";

export function MyEventsManager() {
    const router = useRouter();
    const eventsQuery = useMyEventsQuery();
    const setPrimary = useSetPrimaryEventMutation();
    const deleteEvent = useDeleteEventMutation();
    const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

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
    const selectedEvent = events.find((event) => event.id === selectedEventId) ?? null;
    const undatedEventsCount = events.filter((event) => !event.startsAt && !event.startDate).length;
    const hasPrimaryEvent = events.some((event) => event.isPrimary);

    return (
        <Sheet open={selectedEvent !== null} onOpenChange={(open) => { if (!open) setSelectedEventId(null); }}>
            <section
                className="relative isolate flex flex-1 flex-col overflow-hidden px-5 py-6 sm:px-7 sm:py-8"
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

                    {eventsQuery.isLoading ? (
                        <p className="mt-8 text-sm text-[#687797]">Загружаем встречи...</p>
                    ) : events.length ? (
                        <ul className="mt-8 flex flex-col gap-6">
                            {events.map((event) => (
                                <li key={event.id}>
                                    <button
                                        type="button"
                                        aria-label={`Открыть событие: ${event.title}`}
                                        onClick={() => setSelectedEventId(event.id)}
                                        className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-[26px] border border-white bg-white/90 p-5 text-left text-[#141a30] shadow-[0_8px_24px_rgba(51,85,157,0.12)] transition-transform hover:bg-white active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0868f7] focus-visible:ring-offset-2 sm:p-6"
                                    >
                                        <span className="min-w-0">
                                            <span className="inline-flex h-9 max-w-full items-center gap-2 rounded-full bg-[#e8f0ff] px-3.5 text-sm font-semibold text-[#0868f7]">
                                                <Clock3 aria-hidden="true" className="size-5 shrink-0" />
                                                <span className="truncate">{formatEventTime(event.startsAt, event.startDate ?? null)}</span>
                                            </span>
                                            <span className="mt-3 flex min-w-0 items-center gap-2">
                                                <span className="line-clamp-2 text-lg font-bold leading-tight text-[#11172c] sm:text-xl">{event.title}</span>
                                                {event.isPrimary ? <Star aria-label="Главная встреча" className="size-5 shrink-0 fill-[#f56c68] text-[#f56c68]" /> : null}
                                            </span>
                                            {event.location ? (
                                                <span className="mt-2 flex min-w-0 items-center gap-1.5 text-sm text-[#65749a]">
                                                    <MapPin aria-hidden="true" className="size-4 shrink-0" />
                                                    <span className="truncate">{event.location}</span>
                                                </span>
                                            ) : null}
                                        </span>
                                        <span aria-hidden="true" className="grid size-[72px] shrink-0 place-items-center rounded-full bg-[#e8f0ff] text-[48px] leading-none sm:size-24 sm:text-[64px]">
                                            {getEventEmoji(event.title, event.description)}
                                        </span>
                                    </button>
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

            <SheetContent
                side="bottom"
                aria-describedby={undefined}
                className="max-h-[88dvh] gap-0 overflow-y-auto rounded-t-[28px] bg-[#fbfcff] px-0 pb-0 pt-7 sm:mx-auto sm:max-w-lg"
            >
                {selectedEvent ? (
                    <EventDetails
                        event={selectedEvent}
                        onEdit={() => router.push(`/events/${encodeURIComponent(selectedEvent.id)}/edit`)}
                        onSetPrimary={() => setPrimary.mutate(selectedEvent.id)}
                        onDelete={() => removeEvent(selectedEvent.id)}
                        isSettingPrimary={setPrimary.isPending}
                        isDeleting={deleteEvent.isPending}
                        primaryError={setPrimary.error?.message ?? null}
                        deleteError={deleteEvent.error?.message ?? null}
                        formatEventTime={formatEventTime}
                        getEventEmoji={getEventEmoji}
                    />
                ) : null}
            </SheetContent>
        </Sheet>
    );
}

function EventDetails({
    event,
    onEdit,
    onSetPrimary,
    onDelete,
    isSettingPrimary,
    isDeleting,
    primaryError,
    deleteError,
    formatEventTime,
    getEventEmoji,
}: {
    event: Event;
    onEdit: () => void;
    onSetPrimary: () => void;
    onDelete: () => void;
    isSettingPrimary: boolean;
    isDeleting: boolean;
    primaryError: string | null;
    deleteError: string | null;
    formatEventTime: (startsAt: string | null, startDate: string | null) => string;
    getEventEmoji: (title: string, description: string) => string;
}) {
    const priceLabel = event.priceType === "free"
        ? "Бесплатно"
        : event.priceType === "paid"
            ? event.priceAmount === null || event.priceAmount === undefined
                ? "Платно"
                : `${new Intl.NumberFormat("ru-RU").format(event.priceAmount)} ₽`
            : null;
    const durationLabel = event.durationMinutes
        ? event.durationMinutes < 60
            ? `${event.durationMinutes} мин`
            : `${Math.floor(event.durationMinutes / 60)} ч${event.durationMinutes % 60 ? ` ${event.durationMinutes % 60} мин` : ""}`
        : null;

    return (
        <div className="flex min-h-0 flex-1 flex-col px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-7">
            <div className="flex items-start gap-4 pr-12">
                <span aria-hidden="true" className="grid size-20 shrink-0 place-items-center rounded-full bg-[#e8f0ff] text-[54px] leading-none">
                    {getEventEmoji(event.title, event.description)}
                </span>
                <SheetHeader className="min-w-0 p-0 text-left">
                    <SheetTitle className="break-words text-2xl font-bold leading-tight text-[#11172c]">{event.title}</SheetTitle>
                    <SheetDescription className="mt-2 flex items-center gap-2 text-sm font-semibold text-[#0868f7]">
                        <Clock3 aria-hidden="true" className="size-4 shrink-0" />
                        {formatEventTime(event.startsAt, event.startDate ?? null)}
                    </SheetDescription>
                </SheetHeader>
            </div>

            <div className="mt-6 flex flex-col gap-5 overflow-y-auto">
                {event.description ? (
                    <p className="whitespace-pre-line text-base leading-relaxed text-[#536487]">{event.description}</p>
                ) : null}
                <div className="flex items-start gap-3 text-[#536487]">
                    <MapPin aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-[#4f628e]" />
                    <p className="break-words text-base leading-relaxed">{event.location || "Место пока не указано"}</p>
                </div>
                {priceLabel ? (
                    <div className="flex items-center gap-3 text-[#536487]">
                        <Ticket aria-hidden="true" className="size-5 shrink-0 text-[#4f628e]" />
                        <p className="text-base">{priceLabel}</p>
                    </div>
                ) : null}
                {durationLabel ? (
                    <div className="flex items-center gap-3 text-[#536487]">
                        <Timer aria-hidden="true" className="size-5 shrink-0 text-[#4f628e]" />
                        <p className="text-base">{durationLabel}</p>
                    </div>
                ) : null}
                {primaryError ? <p role="alert" className="text-sm text-destructive">{primaryError}</p> : null}
                {deleteError ? <p role="alert" className="text-sm text-destructive">{deleteError}</p> : null}
                <EventConnectionsList eventId={event.id} count={event.connectionsCount ?? 0} />
            </div>

            <SheetFooter className="mt-6 flex-row items-center gap-2 px-0 pb-0">
                <Button
                    type="button"
                    variant="ghost"
                    aria-label={event.isPrimary ? "Главная встреча" : "Сделать главной"}
                    disabled={event.isPrimary || isSettingPrimary}
                    onClick={onSetPrimary}
                    className="h-12 min-w-0 flex-1 rounded-full bg-transparent px-2 text-[#0868f7] hover:bg-[#edf3ff] hover:text-[#0868f7] disabled:opacity-100"
                >
                    <Star aria-hidden="true" className={event.isPrimary ? "fill-current" : ""} />
                    <span className="truncate">{event.isPrimary ? "Главная" : "Сделать главной"}</span>
                </Button>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon-lg"
                    aria-label="Редактировать"
                    title="Редактировать"
                    onClick={onEdit}
                    className="size-11 shrink-0 rounded-full bg-[#edf3ff] text-[#0868f7] hover:bg-[#e2ecff] hover:text-[#0868f7]"
                >
                    <Pencil aria-hidden="true" />
                </Button>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon-lg"
                    aria-label="Удалить"
                    title="Удалить"
                    onClick={onDelete}
                    disabled={isDeleting}
                    className="size-11 shrink-0 rounded-full bg-[#fff0f2] text-[#e34858] hover:bg-[#ffe3e7] hover:text-[#d9384a]"
                >
                    <Trash2 aria-hidden="true" />
                </Button>
            </SheetFooter>
        </div>
    );
}