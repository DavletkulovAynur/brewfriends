"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { toLocalDateTimeInput } from "@/components/features/events/helpers/event-schedule";

export type EventSchedule = {
    startDate: string;
    startsAt: string;
    durationMinutes: number | null;
};

type EventSchedulePickerProps = {
    startDate: string;
    startsAt: string;
    durationMinutes: number | null;
    onChange: (schedule: EventSchedule) => void;
};

const durations = [
    { value: 30, label: "30 мин" },
    { value: 60, label: "1 час" },
    { value: 120, label: "2 часа" },
    { value: 180, label: "3 часа" },
    { value: 1440, label: "Весь день" },
];
const times = Array.from({ length: 14 }, (_, index) => `${String(index + 9).padStart(2, "0")}:00`);

function formatLocalDate(date: Date) {
    return toLocalDateTimeInput(date.toISOString()).slice(0, 10);
}

export function EventSchedulePicker({ startDate, startsAt, durationMinutes, onChange }: EventSchedulePickerProps) {
    const [today, setToday] = useState<Date | null>(null);
    const [draftDate, setDraftDate] = useState<string | null>(null);
    const [draftDuration, setDraftDuration] = useState<number | null>(null);
    const [canScrollDatesRight, setCanScrollDatesRight] = useState(false);
    const dateStripRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setToday(new Date());
    }, []);

    const dates = today ? Array.from({ length: 31 }, (_, index) => {
        const date = new Date(today);
        date.setDate(date.getDate() + index);
        return date;
    }) : [];
    const selectedDateInRange = dates.some((date) => formatLocalDate(date) === startDate);

    useEffect(() => {
        const strip = dateStripRef.current;
        if (!strip) return;

        const updateScrollHint = () => {
            setCanScrollDatesRight(strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 1);
        };

        updateScrollHint();
        window.addEventListener("resize", updateScrollHint);
        return () => {
            window.removeEventListener("resize", updateScrollHint);
        };
    }, [dates.length]);

    function openSchedule(date: string) {
        setDraftDuration(date === startDate ? durationMinutes : null);
        setDraftDate(date);
    }

    function confirmSchedule(time: string | null) {
        if (!draftDate) return;
        onChange({
            startDate: draftDate,
            startsAt: time ? `${draftDate}T${time}` : "",
            durationMinutes: draftDuration,
        });
        setDraftDate(null);
    }

    function clearSchedule() {
        onChange({ startDate: "", startsAt: "", durationMinutes: null });
    }

    const selectedDuration = durations.find((duration) => duration.value === durationMinutes);

    return (
        <>
            <section className="flex min-w-0 flex-col gap-3">
                {startDate ? (
                    <div className="flex justify-end">
                        <button type="button" className="text-xs text-muted-foreground underline" onClick={clearSchedule}>
                            Очистить
                        </button>
                    </div>
                ) : null}
                <div className="relative min-w-0">
                    <div
                        ref={dateStripRef}
                        aria-label="Дата встречи"
                        onScroll={() => {
                            const strip = dateStripRef.current;
                            if (strip) setCanScrollDatesRight(strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 1);
                        }}
                        className="flex min-w-0 gap-1 overflow-x-auto overscroll-x-contain pb-2 pr-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    >
                        {dates.map((date) => {
                            const value = formatLocalDate(date);
                            const selected = value === startDate;
                            return (
                                <button
                                    key={value}
                                    type="button"
                                    aria-label={date.toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                                    aria-pressed={selected}
                                    onClick={() => openSchedule(value)}
                                    className={`flex h-20 w-12 shrink-0 flex-col items-center justify-center gap-1 rounded-lg text-xs ${selected ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-accent"}`}
                                >
                                    <span className="capitalize">{date.toLocaleDateString("ru-RU", { weekday: "short" })}</span>
                                    <span className="text-base font-semibold">{date.getDate()}</span>
                                    <span className="text-[10px]">{date.toLocaleDateString("ru-RU", { month: "short" }).replace(".", "")}</span>
                                </button>
                            );
                        })}
                    </div>
                    {canScrollDatesRight ? (
                        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-r from-transparent to-card" />
                    ) : null}
                </div>
                {startDate && today && !selectedDateInRange ? (
                    <button type="button" className="self-start text-sm text-muted-foreground underline" onClick={() => openSchedule(startDate)}>
                        Выбрано: {new Date(`${startDate}T12:00:00`).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })}
                    </button>
                ) : null}
                {startDate ? (
                    <p className="text-sm text-muted-foreground">
                        {startsAt ? startsAt.slice(11, 16) : "Время обсудим в чате"}
                        {selectedDuration ? ` · ${selectedDuration.label}` : ""}
                    </p>
                ) : null}
            </section>

            <Sheet open={draftDate !== null} onOpenChange={(open) => { if (!open) setDraftDate(null); }}>
                <SheetContent side="bottom" showCloseButton={false} aria-describedby={undefined} className="max-h-[90dvh] gap-0 overflow-y-auto rounded-t-2xl px-6 pb-6 pt-6 sm:mx-auto sm:max-w-lg">
                    <SheetHeader className="p-0 text-left">
                        <SheetTitle className="text-lg font-semibold">Время встречи</SheetTitle>
                        <SheetDescription>
                            {draftDate ? new Date(`${draftDate}T12:00:00`).toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long" }) : ""}
                        </SheetDescription>
                    </SheetHeader>
                    <div className="mt-6 flex flex-col gap-3">
                        <span className="text-sm font-semibold">Продолжительность</span>
                        <div role="group" aria-label="Продолжительность" className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                            {durations.map((duration) => (
                                <button key={duration.value} type="button" aria-pressed={draftDuration === duration.value} onClick={() => setDraftDuration(draftDuration === duration.value ? null : duration.value)} className={`min-h-12 rounded-lg px-2 text-sm font-medium ${draftDuration === duration.value ? "bg-primary text-primary-foreground" : "bg-muted text-foreground hover:bg-accent"}`}>
                                    {duration.label}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="mt-6 flex flex-col gap-3">
                        <span className="text-sm font-semibold">Начало встречи</span>
                        <div role="group" aria-label="Время начала" className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                            {times.map((time) => (
                                <button key={time} type="button" aria-pressed={draftDate === startDate && startsAt.slice(11, 16) === time} onClick={() => confirmSchedule(time)} className={`h-12 rounded-lg text-sm font-medium ${draftDate === startDate && startsAt.slice(11, 16) === time ? "bg-primary text-primary-foreground" : "bg-muted text-foreground hover:bg-accent"}`}>
                                    {time}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="mt-6 flex flex-col gap-2">
                        <Button type="button" onClick={() => confirmSchedule(null)}>Время обсудим в чате</Button>
                        <Button type="button" variant="outline" onClick={() => setDraftDate(null)}>Отмена</Button>
                    </div>
                </SheetContent>
            </Sheet>
        </>
    );
}