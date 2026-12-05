/**
 * Eight-pointed star (khatam) drawn as two overlapping squares: the madrasah's decorative motif.
 * Purely ornamental, so it is hidden from assistive technology.
 */
export default function Khatam({ className = '', strokeWidth = 1 }: { className?: string; strokeWidth?: number }) {
    return (
        <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth={strokeWidth} aria-hidden="true" focusable="false" className={className}>
            <rect x="20" y="20" width="60" height="60" />
            <rect x="20" y="20" width="60" height="60" transform="rotate(45 50 50)" />
            <circle cx="50" cy="50" r="16" />
            <rect x="38.7" y="38.7" width="22.6" height="22.6" transform="rotate(45 50 50)" />
        </svg>
    );
}
