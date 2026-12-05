<?php

namespace App\Http\Controllers;

use App\Models\Page;
use App\Models\Post;
use App\Models\Program;
use Illuminate\Http\Response;

/**
 * robots.txt and sitemap.xml. Both follow SITE_INDEXABLE, so the demo stays out of search engines
 * and the real domain only needs that one variable switched on.
 */
class SeoController extends Controller
{
    /** Fixed public pages, with how often they usually change. */
    public const PAGES = ['/' => 'daily', '/berita' => 'daily', '/prestasi' => 'weekly', '/profil' => 'monthly', '/program' => 'monthly',
        '/mahad' => 'monthly', '/perpustakaan' => 'monthly', '/galeri' => 'weekly', '/majalah' => 'monthly', '/alumni' => 'monthly'];

    public function robots(): Response
    {
        $body = config('site.indexable')
            ? "User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /login\n\nSitemap: ".config('site.url')."/sitemap.xml\n"
            : "User-agent: *\nDisallow: /\n";

        return response($body, 200, ['Content-Type' => 'text/plain; charset=UTF-8']);
    }

    public function sitemap(): Response
    {
        $urls = [];
        if (config('site.indexable')) {
            foreach (self::PAGES as $path => $freq) {
                $urls[] = ['loc' => $path, 'changefreq' => $freq];
            }
            foreach (Program::withDetailPage() as $program) {
                $urls[] = ['loc' => "/program/{$program->slug}", 'lastmod' => $program->updated_at];
            }
            foreach (Page::where('is_published', true)->orderBy('id')->get(['slug', 'updated_at']) as $page) {
                $urls[] = ['loc' => "/halaman/{$page->slug}", 'lastmod' => $page->updated_at];
            }
            foreach (Post::published()->latest('published_at')->get(['slug', 'published_at', 'updated_at']) as $post) {
                $urls[] = ['loc' => "/berita/{$post->slug}", 'lastmod' => $post->published_at];
            }
        }

        $xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n".'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'."\n";
        foreach ($urls as $u) {
            $xml .= '  <url><loc>'.e(config('site.url').$u['loc']).'</loc>'
                .(isset($u['lastmod']) ? '<lastmod>'.$u['lastmod']->toAtomString().'</lastmod>' : '')
                .(isset($u['changefreq']) ? "<changefreq>{$u['changefreq']}</changefreq>" : '')
                ."</url>\n";
        }
        $xml .= "</urlset>\n";

        return response($xml, 200, ['Content-Type' => 'application/xml; charset=UTF-8']);
    }
}
