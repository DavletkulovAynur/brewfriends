export function WelcomeHero() {
    return (
        <section className="relative flex aspect-[1199/1050] flex-col justify-between">
            <div
                aria-hidden="true"
                className="absolute inset-0 bg-bottom bg-no-repeat"
                style={{
                    backgroundImage: "url('/preview.webp')",
                    backgroundSize: "100% auto",
                }}
            />
        </section>
    );
}