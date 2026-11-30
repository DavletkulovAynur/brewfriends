import { BookOpen, Coffee, Ellipsis, Laptop, TreePine, type LucideIcon } from "lucide-react";

export const placeTypes = [
    { value: "cafe", label: "Кафе", placeholder: "Название кафе", icon: Coffee },
    { value: "coworking", label: "Коворкинг", placeholder: "Название коворкинга", icon: Laptop },
    { value: "anticafe", label: "Антикафе", placeholder: "Название антикафе", icon: Coffee },
    { value: "library", label: "Библиотека", placeholder: "Название библиотеки", icon: BookOpen },
    { value: "park", label: "Парк", placeholder: "Название парка", icon: TreePine },
    { value: "custom", label: "Другое место", placeholder: "Название или адрес", icon: Ellipsis },
] as const satisfies readonly {
    value: string;
    label: string;
    placeholder: string;
    icon: LucideIcon;
}[];

export type PlaceType = typeof placeTypes[number]["value"];
export type CatalogPlaceType = Exclude<PlaceType, "custom">;
export type LocationType = PlaceType | "none";
export type Place = { name: string; area: string };

export const placeCatalog: Record<CatalogPlaceType, Place[]> = {
    cafe: [
        { name: "Кофейня в центре", area: "Центр Уфы" },
        { name: "Кофейня у парка", area: "Рядом с парком Якутова, Уфа" },
    ],
    coworking: [
        { name: "Коворкинг на Ленина", area: "Центр Уфы" },
        { name: "Рабочая станция", area: "Советский район, Уфа" },
    ],
    anticafe: [
        { name: "Территория общения", area: "Центр Уфы" },
        { name: "Время встреч", area: "Советский район, Уфа" },
    ],
    library: [
        { name: "Национальная библиотека Республики Башкортостан", area: "Уфа" },
        { name: "Городская библиотека", area: "Центр Уфы" },
    ],
    park: [
        { name: "Парк имени Якутова", area: "Железнодорожный район, Уфа" },
        { name: "Сад имени Салавата Юлаева", area: "Центр Уфы" },
        { name: "Парк Победы", area: "Орджоникидзевский район, Уфа" },
    ],
};

export function parseLocation(value: string): { type: LocationType; name: string } {
    if (!value || value === "Место пока не указано") return { type: "none", name: "" };

    const knownCafe = placeCatalog.cafe.some((cafe) => cafe.name === value);
    if (knownCafe) return { type: "cafe", name: value };

    for (const type of placeTypes) {
        if (type.value === "custom") continue;
        const prefix = `${type.label}: `;
        if (value.startsWith(prefix)) return { type: type.value, name: value.slice(prefix.length) };
    }

    return { type: "custom", name: value };
}

export function formatLocation(type: LocationType, name: string): string {
    if (type === "none" || !name.trim()) return "";
    if (type === "cafe") return name.trim();
    if (type === "custom") return name.trim();

    const placeType = placeTypes.find((item) => item.value === type);
    return placeType ? `${placeType.label}: ${name.trim()}` : name.trim();
}