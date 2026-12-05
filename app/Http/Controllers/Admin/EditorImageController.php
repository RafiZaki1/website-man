<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\ImageService;
use App\Support\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Images dropped into the rich text editor: stored as WebP and returned as a URL for the <img>.
 */
class EditorImageController extends Controller
{
    public function __invoke(Request $request, ImageService $images): JsonResponse
    {
        abort_unless($request->user()->canAny(['posts.manage', 'pages.manage']), 403);

        $request->validate(['image' => ['required', 'file', 'mimes:jpg,jpeg,png,webp', 'max:5120']]);
        $path = $images->store($request->file('image'), 'editor/'.now()->format('Y/m'), 1600);

        return response()->json(['url' => Media::url($path)]);
    }
}
