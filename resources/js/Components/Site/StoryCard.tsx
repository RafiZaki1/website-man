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
            <H className="story-title mt-1.5 font-serif text-lg font-semibold leading-snug text-d">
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

const TINTS = ['tint-1', 'tint-2', 'tint-4', 'tint-3'];

/** Small tinted card: square thumbnail, category chip, date and title. Used in the home news grid. */
export function StoryCompact({ post, index = 0 }: { post: PostCard; index?: number }) {
    return (
        <article className={`story relative grid grid-cols-[5.5rem_1fr] items-start gap-3.5 rounded-2xl p-3 transition-shadow hover:shadow-md sm:grid-cols-[6rem_1fr] ${TINTS[index % TINTS.length]}`}>
            <div className="aspect-square overflow-hidden rounded-xl bg-tl">
                {post.image && <img src={post.image} alt="" width={192} height={192} loading="lazy" className="h-full w-full object-cover object-top" />}
            </div>
            <div className="min-w-0 py-0.5">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.6875rem] text-m">
                    {post.category && <span className="chip">{post.category.name}</span>}
                    <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at)}</time>
                </p>
                <h3 className="story-title mt-1.5 line-clamp-3 text-sm font-bold leading-snug text-d sm:text-[0.9375rem]">
                    <Link href={post.url} className="after:absolute after:inset-0">
                        {post.title}
                    </Link>
                </h3>
            </div>
        </article>
    );
}

/** Large photo card with the title over a dark gradient: the lead story. */
export function StoryFeature({ post }: { post: PostCard }) {
    return (
        <article className="story story-dark on-dark relative isolate flex min-h-[22rem] flex-col justify-end overflow-hidden rounded-2xl bg-d p-5 text-white sm:min-h-[26rem] sm:p-7">
            {post.image && <img src={post.image} alt="" width={post.image_width ?? 720} height={post.image_height ?? 900} className="absolute inset-0 -z-10 h-full w-full object-cover object-top" />}
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-d via-d/75 to-d/0" />
            <p className="flex flex-wrap items-center gap-2 text-xs text-white/85">
                {post.category && <span className="chip">{post.category.name}</span>}
                <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at)}</time>
                <span aria-hidden="true">·</span>
                <span>{post.reading_minutes} menit baca</span>
            </p>
            <h3 className="story-title mt-3 text-xl font-extrabold leading-tight text-white sm:text-[1.75rem]">
                <Link href={post.url} className="after:absolute after:inset-0">
                    {post.title}
                </Link>
            </h3>
            {post.excerpt && <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-white/85 sm:text-base">{post.excerpt}</p>}
        </article>
    );
}
