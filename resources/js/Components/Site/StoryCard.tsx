import Poster from '@/Components/Site/Poster';
import { formatDate } from '@/lib/format';
import type { PostCard } from '@/types';
import { Link } from '@inertiajs/react';

/** Poster on top, metadata and title below: used in rails and grids. */
export function StoryTile({ post, priority = false, headingLevel = 3 }: { post: PostCard; priority?: boolean; headingLevel?: 2 | 3 }) {
    const H = `h${headingLevel}` as 'h2' | 'h3';
    return (
        <article className="story relative">
            <Poster src={post.image} width={post.image_width} height={post.image_height} priority={priority} className="rounded-2xl" />
            <p className="mt-3 flex flex-wrap gap-x-2 text-xs font-semibold text-m">
                {post.category && <span className="text-p">{post.category.name}</span>}
                <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at)}</time>
            </p>
            <H className="story-title mt-1.5 line-clamp-3 text-base font-bold leading-snug text-d">
                <Link href={post.url} className="after:absolute after:inset-0">
                    {post.title}
                </Link>
            </H>
        </article>
    );
}

/** Small poster at the left, text at the right: used for lists and sidebars. */
export function StoryRow({ post, showExcerpt = false, headingLevel = 3 }: { post: PostCard; showExcerpt?: boolean; headingLevel?: 2 | 3 }) {
    const H = `h${headingLevel}` as 'h2' | 'h3';
    return (
        <article className="story relative grid grid-cols-[5.5rem_1fr] gap-4 sm:grid-cols-[7rem_1fr]">
            <Poster src={post.image} width={post.image_width} height={post.image_height} className="rounded-2xl" />
            <div className="min-w-0 py-0.5">
                <p className="flex flex-wrap gap-x-2 text-xs font-semibold text-m">
                    {post.category && <span className="text-p">{post.category.name}</span>}
                    <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at)}</time>
                </p>
                <H className="story-title mt-1.5 font-serif text-base font-semibold leading-snug text-d sm:text-lg">
                    <Link href={post.url} className="after:absolute after:inset-0">
                        {post.title}
                    </Link>
                </H>
                {showExcerpt && post.excerpt && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-m">{post.excerpt}</p>}
            </div>
        </article>
    );
}

