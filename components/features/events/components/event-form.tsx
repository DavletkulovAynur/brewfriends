"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { EventLocationPicker } from "@/components/features/events/components/event-location-picker";
import { EventPriceField } from "@/components/features/events/components/event-price-field";
import { EventSchedulePicker } from "@/components/features/events/components/event-schedule-picker";
import type { EventSchedule } from "@/components/features/events/components/event-schedule-picker";
import { toLocalDateTimeInput } from "@/components/features/events/helpers/event-schedule";
import { getTelegramInitData, getTelegramWebApp } from "@/lib/telegram";
import type { EventPriceType } from "@/domain/events/event.types";

export type EventFormValues = {
    title: string;
    description: string;
    location: string;
    priceType: EventPriceType;
    priceAmount: number | null;
    startsAt: string | null;
    startDate: string | null;
    durationMinutes: number | null;
};

type EventFormProps = {
    initialValues?: EventFormValues;
    submitLabel: string;
    isPending: boolean;
    error: string | null;
    cancelHref: string;
    onSubmit: (values: EventFormValues) => void;
};

export function EventForm({
    initialValues = {
        title: "",
        description: "",
        location: "",
        priceType: "free",
        priceAmount: null,
        startsAt: null,
        startDate: null,
        durationMinutes: null,
    },
    submitLabel,
    isPending,
    error,
    cancelHref,
    onSubmit,
}: EventFormProps) {
    const router = useRouter();
    const [title, setTitle] = useState(initialValues.title);
    const [description, setDescription] = useState(initialValues.description);
    const [location, setLocation] = useState(initialValues.location === "Место пока не указано" ? "" : initialValues.location);
    const [priceType, setPriceType] = useState<EventPriceType>(initialValues.priceType);
    const [priceAmount, setPriceAmount] = useState(initialValues.priceAmount?.toString() ?? "");
    const [startsAt, setStartsAt] = useState(toLocalDateTimeInput(initialValues.startsAt));
    const [selectedDate, setSelectedDate] = useState(initialValues.startDate ?? toLocalDateTimeInput(initialValues.startsAt).slice(0, 10));
    const [hasTelegramBackButton, setHasTelegramBackButton] = useState(false);
    const [durationMinutes, setDurationMinutes] = useState<number | null>(initialValues.durationMinutes);

    useEffect(() => {
        const backButton = getTelegramWebApp()?.BackButton;
        if (!backButton || !getTelegramInitData()) return;

        const goBack = () => router.push(cancelHref);
        backButton.show();
        backButton.onClick(goBack);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setHasTelegramBackButton(true);

        return () => {
            backButton.offClick(goBack);
            backButton.hide();
        };
    }, [cancelHref, router]);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        onSubmit({
            title: title.trim(),
            description: description.trim(),
            location: location.trim(),
            priceType,
            priceAmount: priceType === "free" ? null : Number(priceAmount),
            startsAt: startsAt ? new Date(startsAt).toISOString() : null,
            startDate: selectedDate || null,
            durationMinutes,
        });
    }

    return (
        <div className="relative flex flex-1 flex-col gap-6 p-4 pt-4">
            <div aria-hidden="true" className="pointer-events-none absolute right-0 top-16 z-0 h-44 w-36">
                <div className="absolute right-0 top-0 size-32 rounded-full bg-[radial-gradient(circle_at_35%_35%,rgba(59,130,246,0.2),rgba(59,130,246,0.04)_62%,transparent_70%)]" />
                <div className="absolute bottom-2 right-3 size-24 rounded-full border-[16px] border-blue-500/10" />
                <div className="absolute right-7 top-7 h-7 w-2 rotate-[-28deg] rounded-full bg-blue-500" />
                <div className="absolute right-12 top-16 h-5 w-2 rotate-[-48deg] rounded-full bg-blue-500/80" />
            </div>
            <form onSubmit={handleSubmit} className="relative z-10 flex flex-col gap-2">
                <header className="flex min-h-9 items-center justify-between gap-3">
                    {hasTelegramBackButton ? <span /> : (
                        <Button type="button" variant="ghost" onClick={() => router.push(cancelHref)}>
                            Назад
                        </Button>
                    )}
                </header>

                <section className="relative isolate -mx-4 -mt-2 overflow-hidden px-4 pb-4 pt-4" aria-labelledby="event-form-heading">
                    <h1 id="event-form-heading" className="relative z-10 max-w-[72%] text-4xl font-bold leading-[1.05] text-foreground">
                        Новая встреча
                    </h1>
                    <p className="relative z-10 mt-3 max-w-[75%] text-base leading-6 text-muted-foreground">
                        Расскажите, какую встречу хотите организовать
                    </p>
                </section>

                <section className="flex min-w-0 flex-col gap-2">
                    <Input
                        id="event-title"
                        required
                        maxLength={100}
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                        placeholder="Как назовём встречу?"
                    />
                </section>

                <section className="flex min-w-0 flex-col gap-2 mb-4">

                    <Textarea
                        id="event-description"
                        required
                        maxLength={500}
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        placeholder="Ищу компанию для работы в коворкинге в субботу"
                    />
                    <p className="text-xs text-muted-foreground">
                        Опиши встречу коротко, до 500 символов.
                    </p>
                </section>

                <div className="mb-4">
                    <div className="rounded-xl border border-border bg-card p-2">
                        <EventSchedulePicker
                            startDate={selectedDate}
                            startsAt={startsAt}
                            durationMinutes={durationMinutes}
                            onChange={(schedule: EventSchedule) => {
                                setSelectedDate(schedule.startDate);
                                setStartsAt(schedule.startsAt);
                                setDurationMinutes(schedule.durationMinutes);
                            }}
                        />


                    </div>
                    <span className="text-xs text-muted-foreground">
                        Когда? Необязательно
                    </span>
                </div>


                <div className="mb-4">
                    <div className="rounded-xl border border-border bg-card p-4">
                        <EventLocationPicker value={location} onChange={setLocation} />
                    </div>
                    <span className="text-xs text-muted-foreground">
                        Место Необязательно
                    </span>
                </div>


                <div className="mb-4">
                    <div className="rounded-xl border border-border bg-card p-4">
                        <EventPriceField
                            priceType={priceType}
                            priceAmount={priceAmount}
                            onPriceTypeChange={setPriceType}
                            onPriceAmountChange={setPriceAmount}
                        />
                    </div>
                    <span className="text-xs text-muted-foreground">
                        Стоимость
                    </span>
                </div>





                {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
                <Button
                    type="submit"
                    variant="secondary"
                    className="w-full"
                    size="xl"
                    disabled={
                        isPending ||
                        !title.trim() ||
                        !description.trim() ||
                        (priceType !== "free" && (!priceAmount || !Number.isSafeInteger(Number(priceAmount))))
                    }
                >
                    {isPending ? "Сохраняем..." : submitLabel}
                </Button>
            </form>
        </div>
    );
}