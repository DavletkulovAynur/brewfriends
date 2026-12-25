import { describe, expect, it } from "vitest";
import { formatLocation, parseLocation } from "./event-location";

describe("event location", () => {
    it("keeps existing cafe values readable", () => {
        expect(parseLocation("Кофейня в центре")).toEqual({ type: "cafe", name: "Кофейня в центре" });
        expect(parseLocation("Кофейня у парка")).toEqual({ type: "cafe", name: "Кофейня у парка" });
    });

    it("keeps the cafe category and branch address when reopening an event", () => {
        const branch = "Мама варит кофе, Уфа, ул. Кирова, 34";
        const value = formatLocation("cafe", branch);
        expect(value).toBe(`Кафе: ${branch}`);
        expect(parseLocation(value)).toEqual({ type: "cafe", name: branch });
        expect(formatLocation(parseLocation(value).type, parseLocation(value).name)).toBe(value);
    });

    it("round-trips categorized places", () => {
        const value = formatLocation("park", "Парк имени Якутова");
        expect(value).toBe("Парк: Парк имени Якутова");
        expect(parseLocation(value)).toEqual({ type: "park", name: "Парк имени Якутова" });
    });

    it.each([
        ["coworking", "Коворкинг", "ТаймОфис, Уфа, ул. Карла Маркса, 15/2"],
        ["anticafe", "Антикафе", "Papa's Club, Уфа, ул. Кавказская, 6/8"],
        ["library", "Библиотека", "Центральная городская библиотека, Уфа, ул. Комсомольская, 138"],
    ] as const)("keeps the %s category and full address after saving", (type, label, name) => {
        const value = formatLocation(type, name);
        expect(value).toBe(`${label}: ${name}`);
        expect(parseLocation(value)).toEqual({ type, name });
    });

    it("keeps custom places as plain text and clears none", () => {
        expect(formatLocation("custom", "Набережная")).toBe("Набережная");
        expect(parseLocation("Набережная")).toEqual({ type: "custom", name: "Набережная" });
        expect(formatLocation("none", "")).toBe("");
    });
});
