import Icon from '@/Components/Icon';
import { useSite } from '@/lib/site';
import { useId } from 'react';

export default function SearchForm({ className = '' }: { className?: string }) {
    const { text } = useSite();
    const id = useId();

    return (
        <form action="/cari" method="get" role="search" className={`flex ${className}`}>
            <label htmlFor={id} className="sr-only">
                {text('search_label')}
            </label>
            <input
                id={id}
                type="search"
                name="q"
                placeholder={text('search_placeholder')}
                className="field min-h-11 rounded-r-none border-r-0"
            />
            <button type="submit" className="btn-primary rounded-l-none px-3" aria-label={text('search_label')}>
                <Icon name="search" />
            </button>
        </form>
    );
}
