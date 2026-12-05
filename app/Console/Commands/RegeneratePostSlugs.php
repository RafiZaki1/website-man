<?php

namespace App\Console\Commands;

use App\Support\PostSlugs;
use App\Support\Slug;
use Illuminate\Console\Command;

class RegeneratePostSlugs extends Command
{
    protected $signature = 'posts:reslug';

    protected $description = 'Shorten post slugs longer than '.Slug::MAX.' characters at a word boundary, with 301s from the old addresses';

    public function handle(): int
    {
        $changed = PostSlugs::regenerate();
        if (! $changed) {
            $this->info('Semua slug sudah rapi.');

            return self::SUCCESS;
        }
        $this->table(['Slug lama', 'Slug baru'], collect($changed)->map(fn ($new, $old) => [$old, $new])->values()->all());
        $this->info(count($changed).' slug diperbarui; alamat lama dialihkan dengan 301.');

        return self::SUCCESS;
    }
}
