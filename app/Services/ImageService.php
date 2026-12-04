<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\Encoders\WebpEncoder;
use Intervention\Image\ImageManager;

/**
 * Stores uploaded images on the public disk, converted to WebP.
 * SVG and ICO are kept as-is (logo/favicon) since they are not raster-converted.
 */
class ImageService
{
    public function store(UploadedFile $file, string $dir, int $maxWidth = 1920, int $quality = 80): string
    {
        $ext = strtolower($file->getClientOriginalExtension());

        if (in_array($ext, ['svg', 'ico'], true)) {
            return $file->storeAs($dir, Str::uuid().'.'.$ext, 'public');
        }

        $image = ImageManager::usingDriver(Driver::class)
            ->decodePath($file->getRealPath())
            ->orient()
            ->scaleDown(width: $maxWidth);

        $path = trim($dir, '/').'/'.Str::uuid().'.webp';
        Storage::disk('public')->put($path, (string) $image->encode(new WebpEncoder(quality: $quality, strip: true)));

        return $path;
    }

    public function delete(?string $path): void
    {
        if ($path && ! Str::startsWith($path, ['http://', 'https://', '/'])) {
            Storage::disk('public')->delete($path);
        }
    }
}
