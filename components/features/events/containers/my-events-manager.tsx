"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Clock3, MapPin, Pencil, Star, Trash2 } from "lucide-react";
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
                    .toLocaleUpperCase("ru-RU")
                : "Без даты";
        }

        const start = new Date(startsAt);
        const date = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short" })
            .format(start)
            .replace(".", "")
            .toLocaleUpperCase("ru-RU");
        const time = new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit" }).format(start);
        return `${date} · ${time}`;
    }

    return (
        <section className="flex flex-col gap-4 px-4 pb-6 sm:px-6" aria-busy={eventsQuery.isLoading}>
            <div className="flex items-end justify-between gap-3 px-1">
                <h2 className="text-lg font-semibold">Мои события</h2>
                <span className="text-xs text-muted-foreground">{eventsQuery.data?.length ?? 0}</span>
            </div>

            {eventsQuery.error ? (
                <p role="alert" className="text-sm text-destructive">{eventsQuery.error.message}</p>
            ) : null}
            {setPrimary.error ? <p role="alert" className="text-sm text-destructive">{setPrimary.error.message}</p> : null}
            {deleteEvent.error ? <p role="alert" className="text-sm text-destructive">{deleteEvent.error.message}</p> : null}

            {eventsQuery.isLoading ? (
                <p className="px-1 text-sm text-muted-foreground">Загружаем встречи...</p>
            ) : eventsQuery.data?.length ? (
                <ul className="flex flex-col gap-4">
                    {eventsQuery.data.map((event) => (
                        <li key={event.id} className="relative isolate overflow-hidden rounded-[24px] bg-[#087cf5] p-5 text-white shadow-sm sm:p-6">
                            <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-32 -z-10 size-72 rounded-full border-[30px] border-white/[0.08]" />
                            <div className="relative">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white/15 px-3 text-xs font-semibold backdrop-blur-sm">
                                        <Clock3 className="size-4" aria-hidden="true" />
                                        {formatEventTime(event.startsAt, event.startDate ?? null)}
                                    </span>
                                    {event.isPrimary ? (
                                        <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-xs font-semibold text-[#e77b69] shadow-sm">
                                            <Star className="size-3.5 fill-current" aria-hidden="true" />
                                            Главная встреча
                                        </span>
                                    ) : null}
                                </div>

                                <h3 className="mt-5 break-words text-2xl font-bold leading-tight">{event.title}</h3>
                                {event.description ? (
                                    <p className="mt-2 line-clamp-4 whitespace-pre-line font-serif text-base leading-relaxed text-white/95">
                                        {event.description}
                                    </p>
                                ) : null}
                                <p className="mt-3 flex min-w-0 items-start gap-1.5 text-sm text-white/85">
                                    <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                                    <span className="break-words">{event.location}</span>
                                </p>

                                <div className="mt-5 flex flex-wrap items-center gap-2">
                                    {!event.isPrimary ? (
                                        <Button
                                            type="button"
                                            size="sm"
                                            disabled={setPrimary.isPending}
                                            onClick={() => setPrimary.mutate(event.id)}
                                            className="rounded-full bg-white text-[#087cf5] shadow-sm hover:bg-white/90 hover:text-[#087cf5]"
                                        >
                                            <Star aria-hidden="true" /> Сделать главной
                                        </Button>
                                    ) : null}
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-sm"
                                        aria-label="Редактировать встречу"
                                        title="Редактировать встречу"
                                        onClick={() => router.push(`/events/${encodeURIComponent(event.id)}/edit`)}
                                        className="size-9 rounded-full border border-white/25 bg-white/15 text-white hover:bg-white/25 hover:text-white"
                                    >
                                        <Pencil aria-hidden="true" />
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-sm"
                                        aria-label="Удалить встречу"
                                        title="Удалить встречу"
                                        onClick={() => removeEvent(event.id)}
                                        disabled={deleteEvent.isPending}
                                        className="size-9 rounded-full border border-white/25 bg-white/15 text-white hover:bg-white hover:text-destructive"
                                    >
                                        <Trash2 aria-hidden="true" />
                                    </Button>
                                </div>
                                <EventConnectionsList eventId={event.id} count={event.connectionsCount ?? 0} />
                            </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="px-1 text-sm text-muted-foreground">Пока нет опубликованных встреч.</p>
            )}
        </section>
    );
}