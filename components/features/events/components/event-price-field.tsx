"use client";

import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { EventPriceType } from "@/domain/events/event.types";

type EventPriceFieldProps = {
    priceType: EventPriceType;
    priceAmount: string;
    onPriceTypeChange: (value: EventPriceType) => void;
    onPriceAmountChange: (value: string) => void;
};

export function EventPriceField({ priceType, priceAmount, onPriceTypeChange, onPriceAmountChange }: EventPriceFieldProps) {
    return (
        <section className="flex min-w-0 flex-col gap-2">
            <ToggleGroup
                type="single"
                value={priceType}
                onValueChange={(value) => {
                    if (value === "free" || value === "paid") onPriceTypeChange(value);
                }}
                aria-label="Стоимость встречи"
                className="h-14 w-full grid-cols-2 rounded-full border border-border bg-background p-1"
            >
                <ToggleGroupItem
                    value="paid"
                    className="h-full flex-1 rounded-full px-3 text-base data-[state=on]:bg-primary/10 data-[state=on]:text-foreground"
                >
                    Платно
                </ToggleGroupItem>
                <ToggleGroupItem
                    value="free"
                    className="h-full flex-1 rounded-full px-3 text-base data-[state=on]:bg-primary/10 data-[state=on]:text-foreground"
                >
                    Бесплатно
                </ToggleGroupItem>
            </ToggleGroup>
            {priceType !== "free" ? (
                <div className="flex flex-col gap-2">
                    <label htmlFor="event-price-amount" className="text-sm font-medium">
                        Сумма, ₽
                    </label>
                    <Input
                        id="event-price-amount"
                        type="number"
                        inputMode="numeric"
                        min={1}
                        step={1}
                        required
                        value={priceAmount}
                        onChange={(event) => onPriceAmountChange(event.target.value)}
                        placeholder="Например, 500"
                    />
                </div>
            ) : null}
        </section>
    );
}