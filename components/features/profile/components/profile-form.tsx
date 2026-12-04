import type { FormEvent } from "react";
import { CalendarDays, CalendarPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { ProfileHero } from "@/components/features/profile/components/profile-hero";
import { InterestsSettingsLink } from "@/components/features/interests/containers/interests-settings-link";
import { SettingsLinks } from "@/components/shared/settings-links";
import type { ProfileFormState } from "@/components/features/profile/types/profile.types";
import {
    MEETUP_INTENTS,
    MEETUP_INTENT_DESCRIPTIONS,
    MEETUP_INTENT_EMOJIS,
    MEETUP_INTENT_LABELS,
} from "@/domain/users/meetup-intent";

type ProfileFormProps = {
    form: ProfileFormState;
    isEditing: boolean;
    isSaving: boolean;
    onCancel: () => void;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
    onStatusChange: (status: string) => void;
    onVisibilityChange: (isVisible: boolean) => void;
    onMeetupIntentChange: (meetupIntent: ProfileFormState["meetupIntent"]) => void;
};

export function ProfileForm({
    form,
    isEditing,
    isSaving,
    onCancel,
    onSubmit,
    onStatusChange,
    onVisibilityChange,
    onMeetupIntentChange,
}: ProfileFormProps) {
    return (
        <form onSubmit={onSubmit} className="flex flex-1 flex-col gap-5 p-6 pt-4">
            <div className="relative">
                <ProfileHero
                    name={form.name}
                    isEditing={isEditing}
                    cancelDisabled={isSaving}
                    onCancel={onCancel}
                />
                {isEditing ? (
                    <Button
                        type="submit"
                        variant="secondary"
                        disabled={isSaving}
                        className="absolute right-0 top-3"
                    >
                        {isSaving ? "Saving..." : "Save profile"}
                    </Button>
                ) : null}
            </div>

            <section className="flex flex-col gap-1">
                <label className="flex flex-col rounded-xl bg-card text-card-foreground">
                    <span className="sr-only">Status</span>
                    <Input
                        aria-label="Status"
                        className="h-16 rounded-full border-transparent bg-card px-6 text-lg text-card-foreground shadow-none dark:bg-card"
                        maxLength={60}
                        placeholder="Status."
                        value={form.status}
                        onChange={(event) => onStatusChange(event.target.value)}
                    />
                </label>
                <span className="pl-4 text-sm font-normal text-muted-foreground">
                    Статус
                </span>
            </section>

            <div>
                <section className="flex flex-col gap-3 bg-card overflow-hidden rounded-xl p-4">
                    <div aria-live="polite" className="min-h-10">
                        <p className="text-sm font-medium">
                            {MEETUP_INTENT_LABELS[form.meetupIntent]}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {MEETUP_INTENT_DESCRIPTIONS[form.meetupIntent]}
                        </p>
                    </div>
                    <div className="scrollbar-hidden overflow-x-auto p-2" role="group" aria-label="Твой вайб сегодня">
                        <div className="flex w-max items-center gap-2">
                            {MEETUP_INTENTS.map((intent) => (
                                <button
                                    key={intent}
                                    type="button"
                                    aria-label={MEETUP_INTENT_LABELS[intent]}
                                    aria-pressed={form.meetupIntent === intent}
                                    onClick={() => onMeetupIntentChange(intent)}
                                    title={MEETUP_INTENT_LABELS[intent]}
                                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full outline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white sm:h-14 sm:w-14 ${form.meetupIntent === intent ? "bg-[#e8f1ff]" : ""}`}
                                >
                                    <span
                                        aria-hidden="true"
                                        className="flex h-10 w-10 items-center justify-center rounded-full text-2xl sm:h-12 sm:w-12 sm:text-3xl"
                                    >
                                        {MEETUP_INTENT_EMOJIS[intent]}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                </section>
                <span className="pl-4 text-sm font-normal text-muted-foreground">
                    Твой вайб сегодня
                </span>

            </div>


            <SettingsLinks
                items={[
                    { href: "/events/create", label: "Создать событие", icon: CalendarPlus },
                    { href: "/settings/events", label: "Мои события", icon: CalendarDays },
                ]}
                description="Создавай встречи и приглашай других присоединиться."
            />

            <InterestsSettingsLink />

            <section className="flex flex-col gap-4 rounded-xl bg-card p-4 text-card-foreground">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h2 className="text-sm font-semibold">Profile visibility</h2>
                        <p className="mt-1 text-xs text-muted-foreground">
                            Show your profile to other users.
                        </p>
                    </div>
                    <Switch
                        checked={form.isVisible}
                        onCheckedChange={onVisibilityChange}
                        aria-label="Show profile to other users"
                    />
                </div>
            </section>

        </form>
    );
}