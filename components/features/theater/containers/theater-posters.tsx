"use client";

import { useState } from "react";
import Image from "next/image";
import { EventDetailsSheet } from "@/common/event-details/components/event-details-sheet";
import { Badge } from "@/components/ui/badge";

const performances = [
    {
        format: "Спектакль",
        image: "/theatre/theatre3.jpg",
        imageAlt: "Иллюстрация к спектаклю «ЗАЯТУЛЯК И ХЫУХЫЛУ»",
        title: "Ночь её откровений",
        date: "15 ноября",
        showtime: "19:00",
        venue: "Театр «Сцена»",
        city: "Казань",
    },
    {
        format: "Мюзикл",
        image: "/theatre/theatre2.jpg",
        imageAlt: "Тестовое изображение для спектакля «Сон в летнюю ночь»",
        title: "Сон в летнюю ночь",
        date: "22 ноября",
        showtime: "18:00",
        venue: "Театр имени Камала",
        city: "Казань",
    },
];

export function TheaterPosters() {
    const [selectedPerformance, setSelectedPerformance] = useState<(typeof performances)[number] | null>(null);

    return (
        <section className="flex flex-col gap-3">
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                Спектакли и мюзиклы
            </h2>
            <div className="overflow-hidden rounded-[28px] bg-white text-zinc-900 shadow-sm dark:bg-card dark:text-card-foreground">
                {performances.map((performance) => (
                    <article key={performance.title} className="border-b border-zinc-200 p-4 last:border-b-0 dark:border-zinc-700">
                        <button
                            type="button"
                            onClick={() => setSelectedPerformance(performance)}
                            aria-label={`Подробнее: ${performance.title}`}
                            className="grid w-full grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] items-start gap-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                        >
                            <div className="relative aspect-[3/4] overflow-hidden rounded-[24px] bg-muted">

                                <Image
                                    src={performance.image}
                                    alt={performance.imageAlt}
                                    fill
                                    sizes="(max-width: 640px) 40vw, 230px"
                                    className="object-cover"
                                />
                            </div>
                            <div className="min-w-0 pt-1">
                                <Badge variant="secondary">
                                    {performance.format}
                                </Badge>
                                <h3 className="mt-3 break-words text-xl font-semibold leading-tight">
                                    {performance.title}
                                </h3>
                                <p className="mt-4 break-words text-base font-semibold text-sky-600">
                                    {performance.date} · {performance.showtime}
                                </p>
                                <p className="mt-4 break-words text-base text-zinc-500 dark:text-zinc-400">
                                    {performance.venue}
                                </p>

                            </div>
                        </button>
                        {/* <div className="mt-5 flex items-center gap-2 border-t border-zinc-200 pt-4 text-sm text-zinc-600 sm:mt-6 sm:pt-5 sm:text-base dark:border-zinc-700 dark:text-zinc-300">
                            <UsersRound aria-hidden="true" className="size-5 shrink-0 text-sky-600" />
                            <span>Можно пойти вместе</span>
                        </div> */}
                    </article>
                ))}
            </div>
            <EventDetailsSheet
                event={selectedPerformance ? {
                    title: selectedPerformance.title,
                    posterSrc: selectedPerformance.image,
                    dateLabel: selectedPerformance.date,
                    showtimes: [selectedPerformance.showtime],
                    location: { label: `${selectedPerformance.venue}, ${selectedPerformance.city}` },
                } : null}
                onOpenChange={(open) => {
                    if (!open) setSelectedPerformance(null);
                }}
            />
        </section>
    );
}