import { describe, expect, it } from "vitest";
import { formatLocation, parseLocation } from "./event-location";

describe("event location", () => {
    it("keeps existing cafe values readable", () => {
        expect(parseLocation("Кофейня в центре")).toEqual({ type: "cafe", name: "Кофейня в центре" });
        expect(formatLocation("cafe", "Кофейня у парка")).toBe("Кофейня у парка");
    });

    it("round-trips categorized places", () => {
        const value = formatLocation("park", "Парк имени Якутова");
        expect(value).toBe("Парк: Парк имени Якутова");
        expect(parseLocation(value)).toEqual({ type: "park", name: "Парк имени Якутова" });
    });

    it("keeps custom places as plain text and clears none", () => {
        expect(formatLocation("custom", "Набережная")).toBe("Набережная");
        expect(parseLocation("Набережная")).toEqual({ type: "custom", name: "Набережная" });
        expect(formatLocation("none", "")).toBe("");
    });
});