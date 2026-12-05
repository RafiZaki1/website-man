import Icon from '@/Components/Icon';
import { useSite } from '@/lib/site';
import { useId } from 'react';
import { IS_STATIC } from '@/lib/static';

export default function SearchForm({ className = '' }: { className?: string }) {
    const { text } = useSite();
    const id = useId();

    return (
        <form action={IS_STATIC ? '/berita' : '/cari'} method="get" role="search" className={`relative flex ${className}`}>
            <label htmlFor={id} className="sr-only">
                {text('search_label')}
            </label>
            <input
                id={id}
                type="search"
                name="q"
                placeholder={text('search_placeholder')}
                className="field min-h-11 pr-12"
            />
            <button type="submit" className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl text-m hover:bg-t hover:text-p" aria-label={text('search_label')}>
                <Icon name="search" size={18} />
            </button>
        </form>
    );
}
