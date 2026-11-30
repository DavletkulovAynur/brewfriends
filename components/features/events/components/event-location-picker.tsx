"use client";

import { useState } from "react";
import { Check, MapPin, MapPinOff, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
    formatLocation,
    parseLocation,
    placeCatalog,
    placeTypes,
    type CatalogPlaceType,
    type LocationType,
} from "@/components/features/events/helpers/event-location";

type EventLocationPickerProps = {
    value: string;
    onChange: (value: string) => void;
};

export function EventLocationPicker({ value, onChange }: EventLocationPickerProps) {
    const selected = parseLocation(value);
    const [catalogType, setCatalogType] = useState<CatalogPlaceType | null>(null);
    const [search, setSearch] = useState("");
    const [customOpen, setCustomOpen] = useState(false);
    const [customDraft, setCustomDraft] = useState("");
    const places = catalogType
        ? placeCatalog[catalogType].filter((place) => `${place.name} ${place.area}`.toLocaleLowerCase("ru-RU").includes(search.trim().toLocaleLowerCase("ru-RU")))
        : [];

    function openCatalog(type: CatalogPlaceType) {
        setSearch("");
        setCatalogType(type);
    }

    function openCustom() {
        setCustomDraft(selected.type === "custom" ? selected.name : "");
        setCustomOpen(true);
    }

    function selectPlace(type: CatalogPlaceType, name: string) {
        onChange(formatLocation(type, name));
        setCatalogType(null);
        setSearch("");
    }

    function selectType(type: LocationType) {
        if (type === "none") {
            onChange("");
        } else if (type === "custom") {
            openCustom();
        } else {
            openCatalog(type);
        }
    }

    const selectedCatalogType = selected.type === "none" || selected.type === "custom" ? null : selected.type;
    const currentLabel = selectedCatalogType
        ? placeTypes.find((type) => type.value === selectedCatalogType)?.label.toLocaleLowerCase("ru-RU")
        : "";

    return (
        <>
            <section className="flex min-w-0 flex-col gap-3">
                <div role="group" aria-label="Тип места" className="grid grid-cols-2 gap-2 min-[480px]:grid-cols-3">
                    {placeTypes.map((type) => (
                        <button
                            key={type.value}
                            type="button"
                            aria-pressed={selected.type === type.value}
                            onClick={() => selectType(type.value)}
                            className={`flex min-h-12 min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-2 text-center text-xs leading-tight transition-colors ${selected.type === type.value ? "border-primary bg-primary/10 font-semibold text-primary" : "border-border bg-background text-foreground hover:bg-accent"}`}
                        >
                            <type.icon className="size-4 shrink-0" aria-hidden="true" />
                            <span className="shrink-0">{type.label}</span>
                        </button>
                    ))}
                    <button
                        type="button"
                        aria-pressed={selected.type === "none"}
                        onClick={() => selectType("none")}
                        className={`flex min-h-12 min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-2 text-center text-xs leading-tight transition-colors ${selected.type === "none" ? "border-primary bg-primary/10 font-semibold text-primary" : "border-border bg-background text-foreground hover:bg-accent"}`}
                    >
                        <MapPinOff className="size-4 shrink-0" aria-hidden="true" />
                        <span className="shrink-0">Без места</span>
                    </button>
                </div>
                {value && selected.type !== "none" ? (
                    <button
                        type="button"
                        onClick={() => {
                            if (selected.type === "custom") openCustom();
                            else if (selectedCatalogType) openCatalog(selectedCatalogType);
                        }}
                        className="flex items-center gap-2 self-start text-left text-sm text-foreground"
                    >
                        <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
                        <span className="underline underline-offset-2">{selected.name}</span>
                    </button>
                ) : null}
            </section>

            <Sheet open={customOpen} onOpenChange={setCustomOpen}>
                <SheetContent side="bottom" showCloseButton={false} aria-describedby={undefined} className="gap-0 rounded-t-2xl px-6 pb-6 pt-6 sm:mx-auto sm:max-w-lg">
                    <SheetHeader className="p-0 text-left">
                        <SheetTitle className="text-lg font-semibold">Другое место</SheetTitle>
                        <SheetDescription>Укажите название или адрес встречи</SheetDescription>
                    </SheetHeader>
                    <Input
                        aria-label="Название или адрес места"
                        maxLength={200}
                        autoFocus
                        value={customDraft}
                        onChange={(event) => setCustomDraft(event.target.value)}
                        placeholder="Например, набережная реки Белой"
                        className="mt-5"
                    />
                    <div className="mt-5 flex flex-col gap-2">
                        <Button
                            type="button"
                            disabled={!customDraft.trim()}
                            onClick={() => {
                                onChange(formatLocation("custom", customDraft));
                                setCustomOpen(false);
                            }}
                        >
                            Сохранить место
                        </Button>
                        <Button type="button" variant="outline" onClick={() => setCustomOpen(false)}>
                            Отмена
                        </Button>
                    </div>
                </SheetContent>
            </Sheet>

            <Sheet open={catalogType !== null} onOpenChange={(open) => { if (!open) setCatalogType(null); }}>
                <SheetContent side="bottom" showCloseButton={false} aria-describedby={undefined} className="max-h-[80dvh] gap-0 overflow-y-auto rounded-t-2xl px-6 pb-6 pt-6 sm:mx-auto sm:max-w-lg">
                    <SheetHeader className="p-0 text-left">
                        <SheetTitle className="text-lg font-semibold">{currentLabel ? `Выбрать: ${currentLabel}` : "Выбрать место"}</SheetTitle>
                        <SheetDescription>Уфа</SheetDescription>
                    </SheetHeader>
                    <label className="relative mt-5 block">
                        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                        <Input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Поиск по названию или району"
                            aria-label="Поиск мест"
                            className="pl-9"
                        />
                    </label>
                    <div className="mt-5 flex flex-col divide-y divide-border">
                        {places.map((place) => (
                            <button
                                key={place.name}
                                type="button"
                                aria-pressed={selected.type === catalogType && selected.name === place.name}
                                onClick={() => catalogType && selectPlace(catalogType, place.name)}
                                className="flex min-h-18 items-center gap-3 py-3 text-left"
                            >
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><MapPin className="size-5" aria-hidden="true" /></span>
                                <span className="min-w-0 flex-1"><span className="block font-semibold">{place.name}</span><span className="mt-1 block text-xs text-muted-foreground">{place.area}</span></span>
                                {selected.type === catalogType && selected.name === place.name ? <Check className="size-5 shrink-0 text-primary" aria-hidden="true" /> : null}
                            </button>
                        ))}
                        {places.length === 0 ? <p className="py-8 text-center text-sm text-muted-foreground">Ничего не найдено</p> : null}
                    </div>
                    <Button type="button" variant="outline" className="mt-5" onClick={() => setCatalogType(null)}>Отмена</Button>
                </SheetContent>
            </Sheet>
        </>
    );
}