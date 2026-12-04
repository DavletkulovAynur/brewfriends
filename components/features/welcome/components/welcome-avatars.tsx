const icons = [
    { emoji: "🍿", color: "#ef9678", offset: "translate-y-1" },
    { emoji: "☕", color: "#e8a7a5", offset: "translate-y-4" },
    { emoji: "🎬", color: "#a4b396", offset: "translate-y-0" },
    { emoji: "🎭", color: "#e6a47b", offset: "translate-y-4" },
    { emoji: "🎟️", color: "#edbf71", offset: "translate-y-1" },
];

export function WelcomeAvatars() {
    return (
        <div aria-hidden="true" className="mx-auto mb-4 flex w-full max-w-[390px] items-center justify-between gap-2 pt-4">
            {icons.map((icon) => (
                <div
                    key={icon.emoji}
                    className={`flex size-12 shrink-0 items-center justify-center rounded-full text-2xl sm:size-14 sm:text-[28px] ${icon.offset}`}
                    style={{ backgroundColor: icon.color }}
                >
                    {icon.emoji}
                </div>
            ))}
        </div>

    );
}