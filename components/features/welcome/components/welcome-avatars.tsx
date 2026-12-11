import styles from "./welcome-avatars.module.css";

const emojis = ["👋", "💬", "🫂", "🤝", "🎉"];

export function WelcomeAvatars() {
    return (
        <div aria-hidden="true" className={styles.emojis}>
            {emojis.map((emoji) => (
                <span key={emoji} className={styles.emoji}>
                    {emoji}
                </span>
            ))}
        </div>
    );
}