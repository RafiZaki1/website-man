import SmartLink from '@/Components/Site/SmartLink';
import Icon from '@/Components/Icon';
import type { ReactNode } from 'react';

interface Props {
    id: string;
    kicker?: string | null;
    title: string | null;
    subtitle?: string | null;
    action?: { label?: string; url?: string } | null;
    aside?: ReactNode;
    className?: string;
}

/** Left-aligned section heading; the optional action sits on the baseline at the right. */
export default function SectionHead({ id, kicker, title, subtitle, action, aside, className = '' }: Props) {
    return (
        <div className={`flex flex-wrap items-end justify-between gap-x-8 gap-y-3 ${className}`}>
            <div className="max-w-2xl">
                {kicker && <p className="kicker mb-1.5">{kicker}</p>}
                {title && (
                    <h2 id={id} className="h-section">
                        {title}
                    </h2>
                )}
                {subtitle && <p className="mt-1.5 text-sm leading-relaxed text-m sm:text-base">{subtitle}</p>}
            </div>
            {aside}
            {action?.label && action.url && (
                <SmartLink href={action.url} className="link-more">
                    {action.label}
                    {/* Arrow only on "go to the full list" links, to separate them from in-place actions. */}
                    <Icon name="arrowRight" size={16} />
                </SmartLink>
            )}
        </div>
    );
}
