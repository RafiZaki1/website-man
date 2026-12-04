import { Link } from '@inertiajs/react';
import type { MouseEvent, ReactNode } from 'react';
import { isExternal } from '@/lib/site';

interface Props {
    href: string;
    newTab?: boolean;
    className?: string;
    onClick?: (e: MouseEvent<Element>) => void;
    'aria-label'?: string;
    'aria-current'?: 'page' | undefined;
    children: ReactNode;
}

/** Inertia <Link> for internal paths, plain <a> for external URLs or new-tab links. */
export default function SmartLink({ href, newTab, children, ...rest }: Props) {
    if (isExternal(href) || newTab) {
        return (
            <a href={href} {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
                {children}
            </a>
        );
    }
    return (
        <Link href={href} {...rest}>
            {children}
        </Link>
    );
}
