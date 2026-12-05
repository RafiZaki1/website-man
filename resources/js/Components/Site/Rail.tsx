import Icon from '@/Components/Icon';
import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

interface Props {
    /** Accessible name of the list, e.g. "Berita lainnya". */
    label: string;
    /** Heading content rendered left of the arrow buttons. */
    head?: ReactNode;
    /** Card width classes per breakpoint. */
    itemClass?: string;
    dark?: boolean;
    children: ReactNode;
}

/**
 * Horizontal, snap-scrolling row of cards. Swipe on touch screens; on larger screens two arrow
 * buttons page through it and switch off at either end.
 */
export default function Rail({ label, head, itemClass = 'w-[68%] sm:w-[calc((100%-2.5rem)/3)] lg:w-[calc((100%-3.75rem)/4)]', dark = false, children }: Props) {
    const ref = useRef<HTMLUListElement>(null);
    const [edge, setEdge] = useState({ start: true, end: false });

    const measure = useCallback(() => {
        const el = ref.current;
        if (!el) return;
        setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
    }, []);

    useEffect(() => {
        measure();
        window.addEventListener('resize', measure);
        return () => window.removeEventListener('resize', measure);
    }, [measure]);

    const page = (dir: 1 | -1) => {
        const el = ref.current;
        if (!el) return;
        el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: 'smooth' });
    };

    const btn = `flex h-11 w-11 items-center justify-center rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${
        dark ? 'border-white/30 text-white enabled:hover:bg-white enabled:hover:text-d' : 'border-ln bg-w text-d enabled:hover:border-p enabled:hover:bg-p enabled:hover:text-white'
    }`;

    return (
        <div>
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="min-w-0">{head}</div>
                <div className="hidden gap-2 sm:flex">
                    <button type="button" className={btn} onClick={() => page(-1)} disabled={edge.start} aria-label={`${label}: geser ke kiri`}>
                        <Icon name="arrowLeft" size={18} />
                    </button>
                    <button type="button" className={btn} onClick={() => page(1)} disabled={edge.end} aria-label={`${label}: geser ke kanan`}>
                        <Icon name="arrowRight" size={18} />
                    </button>
                </div>
            </div>
            <ul ref={ref} onScroll={measure} aria-label={label}
                className="-mx-4 mt-6 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-3 [scrollbar-width:thin] sm:mx-0 sm:scroll-px-0 sm:gap-5 sm:px-0">
                {Children.map(children, (child) => child && <li className={`shrink-0 snap-start ${itemClass}`}>{child}</li>)}
            </ul>
        </div>
    );
}
