"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart, Plus, Trash2, X } from "lucide-react";
import type { InterestParticipation, UserInterest } from "@/domain/users/profile.types";
import {
    deleteInterest,
    fetchMyInterests,
    interestsQueryKey,
} from "@/components/features/interests/api/interests.api";
import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { getTelegramInitData, getTelegramWebApp } from "@/lib/telegram";

const participationLabels: Record<InterestParticipation, string> = {
    looking_for_company: "Ищу компанию",
    looking_for_teacher: "Ищу того, кто научит",
    want_to_try: "Хочу попробовать впервые",
    can_teach: "Готов(а) поделиться опытом",
};

export function InterestsList() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const [selectedInterestId, setSelectedInterestId] = useState<string | null>(null);
    const interestsQuery = useQuery({ queryKey: interestsQueryKey, queryFn: fetchMyInterests });
    const deleteMutation = useMutation({
        mutationFn: deleteInterest,
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: interestsQueryKey }),
                queryClient.invalidateQueries({ queryKey: ["profiles", "suggestions"] }),
            ]);
        },
    });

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

    const interests = interestsQuery.data ?? [];
    const selectedInterest = interests.find((interest) => interest.id === selectedInterestId) ?? null;

    function getInterestEmoji(activity: string) {
        const text = activity.toLocaleLowerCase("ru-RU");
        if (/кофе|чай|кулин|готов/.test(text)) return "☕";
        if (/книг|читан|литератур/.test(text)) return "📚";
        if (/фильм|кино|сериал/.test(text)) return "🍿";
        if (/игр|гейм|консол/.test(text)) return "🎮";
        if (/театр|спектакл/.test(text)) return "🎭";
        if (/музык|пени|гитар|концерт/.test(text)) return "🎸";
        if (/спорт|бег|фитнес|йог|теннис|сквош/.test(text)) return "🏃";
        if (/путеше|поезд|поход|прогул/.test(text)) return "🌿";
        if (/фото|рисован|дизайн|творч/.test(text)) return "🎨";
        return "✨";
    }

    return (
        <Sheet open={selectedInterest !== null} onOpenChange={(open) => { if (!open) setSelectedInterestId(null); }}>
            <section
                className="relative isolate flex flex-1 flex-col overflow-hidden px-5 py-6 sm:px-7 sm:py-8"
                aria-busy={interestsQuery.isLoading}
            >
                <div className="relative z-10 flex flex-1 flex-col">
                    <header className="flex flex-col gap-5">
                        <h1 className="text-3xl font-bold text-[#11172c] sm:text-4xl">Мои интересы</h1>
                        <div className="flex flex-wrap gap-2">
                            <span className="inline-flex h-11 items-center gap-2 rounded-full bg-[#0868f7] px-4 text-sm font-semibold text-white shadow-[0_7px_18px_rgba(8,104,247,0.2)]">
                                <Heart aria-hidden="true" className="size-5 fill-current" />
                                Интересы
                                <span className="grid size-7 place-items-center rounded-full bg-white text-sm font-bold text-[#0868f7]">{interests.length}</span>
                            </span>
                        </div>
                    </header>

                    {interestsQuery.isLoading ? (
                        <p className="mt-8 text-sm text-[#687797]">Загружаем интересы...</p>
                    ) : interestsQuery.error ? (
                        <p role="alert" className="mt-5 text-sm text-destructive">{interestsQuery.error.message}</p>
                    ) : interests.length ? (
                        <ul className="mt-8 flex flex-col gap-5">
                            {interests.map((interest) => (
                                <li key={interest.id}>
                                    <article className="relative overflow-hidden rounded-[26px] border border-white bg-white/90 text-[#141a30] shadow-[0_8px_24px_rgba(51,85,157,0.12)]">
                                        <button
                                            type="button"
                                            aria-label={`Открыть интерес: ${interest.activity}`}
                                            onClick={() => setSelectedInterestId(interest.id)}
                                            className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-5  text-left transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0868f7] sm:gap-4 sm:p-6 sm:pb-16"
                                        >
                                            <span className="min-w-0">
                                                <span className="inline-flex min-h-9 max-w-full items-center rounded-full bg-[#e8f0ff] px-3.5 py-1 text-sm font-semibold leading-snug text-[#0868f7]">
                                                    {participationLabels[interest.participation]}
                                                </span>
                                                <span className="mt-3 block break-words text-lg font-bold leading-tight text-[#11172c] sm:text-xl">
                                                    {interest.activity}
                                                </span>

                                            </span>
                                            <span aria-hidden="true" className="grid size-16 shrink-0 place-items-center rounded-full bg-[#e8f0ff] text-4xl leading-none sm:size-20 sm:text-5xl">
                                                {getInterestEmoji(interest.activity)}
                                            </span>
                                        </button>

                                    </article>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="mt-8 rounded-[26px] border border-white bg-white/75 px-5 py-10 text-center shadow-[0_8px_24px_rgba(51,85,157,0.08)]">
                            <span aria-hidden="true" className="text-5xl">✨</span>
                            <p className="mt-4 text-base font-semibold text-[#273657]">Пока интересов нет</p>
                            <p className="mt-1 text-sm text-[#687797]">Добавь занятие, которым хочется поделиться</p>
                        </div>
                    )}

                    <Button
                        type="button"
                        size="xl"
                        onClick={() => router.push("/interests/create")}
                        className="mx-auto mt-auto min-h-14 w-full max-w-[320px] rounded-full bg-[#0868f7] text-base text-white shadow-[0_9px_22px_rgba(8,104,247,0.25)] hover:bg-[#075ce0] sm:text-lg"
                    >
                        <Plus aria-hidden="true" className="size-6" /> Добавить интерес
                    </Button>
                </div>
            </section>
            <SheetContent
                side="bottom"
                aria-describedby={undefined}
                className="max-h-[88dvh] gap-0 overflow-y-auto rounded-t-[28px] bg-[#fbfcff] px-0 pb-0 pt-7 sm:mx-auto sm:max-w-lg"
            >
                {selectedInterest ? (
                    <InterestDetails
                        interest={selectedInterest}
                        emoji={getInterestEmoji(selectedInterest.activity)}
                        deleteError={deleteMutation.error?.message ?? null}
                        isDeleting={deleteMutation.isPending}
                        onDelete={() => deleteMutation.mutate(selectedInterest.id, {
                            onSuccess: () => setSelectedInterestId(null),
                        })}
                    />
                ) : null}
            </SheetContent>
        </Sheet>
    );
}

function InterestDetails({
    interest,
    emoji,
    deleteError,
    isDeleting,
    onDelete,
}: {
    interest: UserInterest;
    emoji: string;
    deleteError: string | null;
    isDeleting: boolean;
    onDelete: () => void;
}) {
    return (
        <div className="flex min-h-0 flex-1 flex-col px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-7">
            <div className="flex items-start gap-4 pr-12">
                <span aria-hidden="true" className="grid size-20 shrink-0 place-items-center rounded-full bg-[#e8f0ff] text-[54px] leading-none">
                    {emoji}
                </span>
                <SheetHeader className="min-w-0 p-0 text-left">
                    <SheetTitle className="break-words text-2xl font-bold leading-tight text-[#11172c]">
                        {interest.activity}
                    </SheetTitle>
                    <SheetDescription className="mt-2 text-sm font-semibold text-[#0868f7]">
                        {participationLabels[interest.participation]}
                    </SheetDescription>
                </SheetHeader>
            </div>

            <div className="mt-6 flex flex-col gap-5 overflow-y-auto">
                {interest.description ? (
                    <p className="whitespace-pre-line break-words text-base leading-relaxed text-[#536487]">
                        {interest.description}
                    </p>
                ) : null}
                {deleteError ? <p role="alert" className="text-sm text-destructive">{deleteError}</p> : null}
            </div>

            <SheetFooter className="mt-6 flex-row items-center px-0 pb-0">
                <Button
                    type="button"
                    variant="ghost"
                    disabled={isDeleting}
                    onClick={onDelete}
                    className="h-12 w-full rounded-full bg-[#fff0f2] text-[#e34858] hover:bg-[#ffe3e7] hover:text-[#d9384a]"
                >
                    <Trash2 aria-hidden="true" />
                    Удалить интерес
                </Button>
            </SheetFooter>
        </div>
    );
}