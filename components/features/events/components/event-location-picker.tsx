"use client";

import { useState } from "react";
import { Check, MapPin, MapPinOff, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { usePlacesQuery } from "@/components/features/places/api/places.query";
import { isDatabasePlaceType } from "@/domain/places/place.types";
import {
    formatLocation,
    parseLocation,
    placeCatalog,
    placeTypes,
    type CatalogPlaceType,
    type LocationType,
    type Place,
} from "@/components/features/events/helpers/event-location";

type EventLocationPickerProps = {
    value: string;
    onChange: (value: string) => void;
};

export function EventLocationPicker({ value, onChange }: EventLocationPickerProps) {
    const placesQuery = usePlacesQuery();
    const selected = parseLocation(value);
    const [catalogType, setCatalogType] = useState<CatalogPlaceType | null>(null);
    const [search, setSearch] = useState("");
    const [customOpen, setCustomOpen] = useState(false);
    const [customDraft, setCustomDraft] = useState("");
    const isDatabaseCatalog = isDatabasePlaceType(catalogType);
    const catalogPlaces: Place[] = isDatabaseCatalog
        ? (placesQuery.data ?? []).filter((place) => place.type === catalogType).map((place) => ({
            id: place.id,
            name: place.name,
            area: place.address,
            value: `${place.name}, ${place.address}`,
        }))
        : catalogType ? placeCatalog[catalogType] : [];
    const places = catalogPlaces.filter((place) => `${place.name} ${place.area}`.toLocaleLowerCase("ru-RU").includes(search.trim().toLocaleLowerCase("ru-RU")));
    const catalogLoading = isDatabaseCatalog && !placesQuery.data && placesQuery.isPending;
    const catalogError = isDatabaseCatalog && !placesQuery.data && placesQuery.isError;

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
    const currentLabel = catalogType
        ? placeTypes.find((type) => type.value === catalogType)?.label.toLocaleLowerCase("ru-RU")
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
                <SheetContent side="bottom" showCloseButton={false} aria-describedby={undefined} className="max-h-[80dvh] gap-0 overflow-hidden rounded-t-2xl px-6 pb-6 pt-6 sm:mx-auto sm:max-w-lg">
                    <SheetHeader className="shrink-0 p-0 text-left">
                        <SheetTitle className="text-lg font-semibold">{currentLabel ? `Выбрать: ${currentLabel}` : "Выбрать место"}</SheetTitle>
                        <SheetDescription>Уфа</SheetDescription>
                    </SheetHeader>
                    <label className="relative mt-5 block shrink-0">
                        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                        <Input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder={isDatabaseCatalog ? "Поиск по названию или адресу" : "Поиск по названию или району"}
                            aria-label="Поиск мест"
                            className="pl-9"
                        />
                    </label>
                    <div className="mt-5 flex min-h-0 flex-col divide-y divide-border overflow-y-auto">
                        {catalogLoading ? <p role="status" className="py-8 text-center text-sm text-muted-foreground">Загружаем места...</p> : null}
                        {catalogError ? (
                            <div className="flex flex-col items-center gap-3 py-8">
                                <p role="alert" className="text-center text-sm text-destructive">Не удалось загрузить места</p>
                                <Button type="button" variant="outline" disabled={placesQuery.isFetching} onClick={() => void placesQuery.refetch()}>Повторить</Button>
                            </div>
                        ) : null}
                        {places.map((place) => (
                            <button
                                key={place.id ?? `${place.name}-${place.area}`}
                                type="button"
                                aria-pressed={selected.type === catalogType && selected.name === (place.value ?? place.name)}
                                onClick={() => catalogType && selectPlace(catalogType, place.value ?? place.name)}
                                className="flex min-h-18 shrink-0 items-center gap-3 py-3 text-left"
                            >
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><MapPin className="size-5" aria-hidden="true" /></span>
                                <span className="min-w-0 flex-1"><span className="block font-semibold">{place.name}</span><span className="mt-1 block text-xs text-muted-foreground">{place.area}</span></span>
                                {selected.type === catalogType && selected.name === (place.value ?? place.name) ? <Check className="size-5 shrink-0 text-primary" aria-hidden="true" /> : null}
                            </button>
                        ))}
                        {!catalogLoading && !catalogError && places.length === 0 ? (
                            <p className="py-8 text-center text-sm text-muted-foreground">{isDatabaseCatalog && !search.trim() ? "Мест пока нет" : "Ничего не найдено"}</p>
                        ) : null}
                    </div>
                    <Button type="button" variant="outline" className="mt-5 shrink-0" onClick={() => setCatalogType(null)}>Отмена</Button>
                </SheetContent>
            </Sheet>
        </>
    );
}
