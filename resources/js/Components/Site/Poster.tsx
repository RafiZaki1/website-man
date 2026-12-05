interface Props {
    src: string | null;
    width?: number | null;
    height?: number | null;
    alt?: string;
    priority?: boolean;
    className?: string;
    sizes?: string;
}

/**
 * The madrasah publishes news as 4:5 Instagram posters with text baked in, so images
 * keep that ratio (object-cover on 4:5 never crops the poster's own text block).
 */
export default function Poster({ src, width, height, alt = '', priority = false, className = '' }: Props) {
    return (
        <div className={`relative aspect-[4/5] overflow-hidden bg-tl ${className}`}>
            {src ? (
                <img
                    src={src}
                    alt={alt}
                    width={width ?? 720}
                    height={height ?? 900}
                    loading={priority ? 'eager' : 'lazy'}
                    decoding={priority ? 'sync' : 'async'}
                    {...(priority ? { fetchpriority: 'high' } : {})}
                    className="h-full w-full object-cover"
                />
            ) : (
                <div className="flex h-full items-center justify-center p-4 text-center text-sm text-m">[Foto belum tersedia]</div>
            )}
        </div>
    );
}
