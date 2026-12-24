"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Coffee, MapPin } from "lucide-react";
import type { Map as LeafletMap } from "leaflet";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useCafesQuery } from "@/components/features/people/api/cafes.query";
import type { Cafe } from "@/domain/cafes/cafe.types";

function isMamaVaritKofe(cafe: Cafe) {
    return /мама\s+варит\s+кофе/i.test(cafe.name);
}

function createCafeLabel(name: string) {
    const label = document.createElement("span");
    label.className = "relative left-1/2 flex h-6 w-max -translate-x-1/2 items-center whitespace-nowrap rounded-full border border-stone-200 bg-white px-2 text-xs font-medium leading-none text-[#06194B] shadow-md";
    label.textContent = name;
    return label;
}

export function PeopleMap() {
    const { data: cafes, isPending, isError } = useCafesQuery();
    const mapContainer = useRef<HTMLDivElement>(null);
    const [selectedCafe, setSelectedCafe] = useState<Cafe | null>(null);
    const [mapStatus, setMapStatus] = useState<"loading" | "ready" | "error">("loading");

    useEffect(() => {
        if (!cafes) return;

        let map: LeafletMap | undefined;
        let cancelled = false;
        const loadingTimeout = window.setTimeout(() => {
            if (!cancelled) setMapStatus("error");
        }, 20000);

        async function initializeMap(cafes: Cafe[]) {
            const apiKey = process.env.NEXT_PUBLIC_MAPTILER_API_KEY;
            if (!apiKey || !mapContainer.current) {
                setMapStatus("error");
                return;
            }

            try {
                const { map: createMap, tileLayer, marker, divIcon, latLngBounds, control } = await import("leaflet");
                if (cancelled || !mapContainer.current) return;

                map = createMap(mapContainer.current, { zoomControl: false });
                map.attributionControl.setPrefix(false);
                control.zoom({ position: "topright" }).addTo(map);
                const tiles = tileLayer(`https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png?key=${encodeURIComponent(apiKey)}`, {
                    maxZoom: 19,
                    attribution: '&copy; <a href="https://www.maptiler.com/copyright/">MapTiler</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
                });
                tiles.on("tileload", () => {
                    window.clearTimeout(loadingTimeout);
                    if (!cancelled) setMapStatus("ready");
                });
                tiles.addTo(map);
                if (cafes.length > 0) {
                    map.fitBounds(latLngBounds(cafes.map((cafe) => [cafe.lat, cafe.lng])), {
                        paddingTopLeft: [50, 60],
                        paddingBottomRight: [50, 150],
                        maxZoom: 13,
                    });
                } else {
                    map.setView([54.73, 55.96], 12);
                }

                for (const cafe of cafes) {
                    const hasBrandLogo = isMamaVaritKofe(cafe);
                    const cafeMarker = marker([cafe.lat, cafe.lng], {
                        title: `Открыть: ${cafe.name}, ${cafe.address}`,
                        icon: divIcon({
                            className: `size-6 cursor-pointer ${hasBrandLogo ? "rounded-full border border-white bg-white shadow-md" : ""} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06194B]`,
                            html: hasBrandLogo
                                ? '<span class="flex h-full w-full items-center justify-center"><img src="/cafes/mvc.png" alt="" width="12" height="16" style="width:12px;height:16px;object-fit:contain" draggable="false" /></span>'
                                : createCafeLabel(cafe.name),
                            iconSize: [24, 24],
                            iconAnchor: [12, 12],
                        }),
                    }).addTo(map);
                    cafeMarker.on("click", () => setSelectedCafe(cafe));
                    cafeMarker.getElement()?.setAttribute("aria-label", `Открыть: ${cafe.name}, ${cafe.address}`);
                }
            } catch {
                if (!cancelled) setMapStatus("error");
            }
        }

        void initializeMap(cafes);
        return () => {
            cancelled = true;
            window.clearTimeout(loadingTimeout);
            map?.remove();
        };
    }, [cafes]);

    const statusMessage = isPending
        ? "Загружаем кофейни..."
        : isError
            ? "Не удалось загрузить кофейни. Попробуйте обновить страницу."
            : mapStatus === "loading"
                ? "Загружаем карту..."
                : mapStatus === "error"
                    ? "Не удалось загрузить карту. Попробуйте обновить страницу."
                    : cafes?.length === 0
                        ? "Кофеен пока нет."
                        : null;

    return (
        <>
            <div className="fixed inset-0 isolate z-0 bg-muted">
                <div ref={mapContainer} className="h-full w-full" aria-label="Карта кафе в Уфе" />
                {statusMessage ? (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 text-center" role="status">
                        <p className="rounded-lg bg-card px-4 py-3 text-sm text-card-foreground shadow-sm">
                            {statusMessage}
                        </p>
                    </div>
                ) : null}
            </div>
            <Sheet open={selectedCafe !== null} onOpenChange={(open) => { if (!open) setSelectedCafe(null); }}>
                <SheetContent side="bottom" className="rounded-t-2xl px-6 pb-8 pt-7 sm:mx-auto sm:max-w-lg">
                    {selectedCafe ? (
                        <>
                            <SheetHeader className="gap-2 p-0 pr-12 text-left">
                                <span className={`flex size-11 items-center justify-center rounded-full ${isMamaVaritKofe(selectedCafe) ? "bg-white" : "bg-primary/10 text-primary"}`}>
                                    {isMamaVaritKofe(selectedCafe) ? (
                                        <Image src="/cafes/mvc.png" alt="" width={24} height={32} className="h-8 w-6 object-contain" />
                                    ) : (
                                        <Coffee className="size-5" aria-hidden="true" />
                                    )}
                                </span>
                                <SheetTitle className="mt-2 text-xl font-semibold">{selectedCafe.name}</SheetTitle>
                                <SheetDescription className="flex items-center gap-1.5">
                                    <MapPin className="size-4 shrink-0" aria-hidden="true" />
                                    {selectedCafe.address}
                                </SheetDescription>
                            </SheetHeader>
                        </>
                    ) : null}
                </SheetContent>
            </Sheet>
        </>
    );
}
