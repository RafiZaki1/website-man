import { useEffect, useState, type RefObject } from 'react';

/**
 * Thin bar along the top of the screen that fills as the reader moves through the text,
 * so a long article shows how much is left. Decorative: the scroll position already says this.
 */
export default function ReadingProgress({ target }: { target: RefObject<HTMLElement | null> }) {
    const [pct, setPct] = useState(0);

    useEffect(() => {
        let frame = 0;
        const update = () => {
            frame = 0;
            const el = target.current;
            if (!el) return;
            const r = el.getBoundingClientRect();
            const total = r.height - window.innerHeight;
            setPct(total <= 0 ? (r.top < 0 ? 100 : 0) : Math.min(100, Math.max(0, (-r.top / total) * 100)));
        };
        const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
            if (frame) cancelAnimationFrame(frame);
        };
    }, [target]);

    return (
        <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] bg-transparent">
            <div className="h-full origin-left bg-p transition-[width] duration-100" style={{ width: `${pct}%` }} />
        </div>
    );
}
