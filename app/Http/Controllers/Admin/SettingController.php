<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateSettingsRequest;
use App\Models\Setting;
use App\Services\ImageService;
use App\Support\Settings;
use App\Support\Theme;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    public const GROUP_LABELS = [
        'identitas' => 'Identitas',
        'tema' => 'Tema',
        'kontak' => 'Kontak & Sosial',
        'header' => 'Header',
        'footer' => 'Footer',
        'seo' => 'SEO',
        'beranda' => 'Beranda',
    ];

    public function index(): Response
    {
        $groups = Setting::orderBy('sort')->get()
            ->groupBy('group')
            ->map(fn ($items, $group) => [
                'key' => $group,
                'label' => self::GROUP_LABELS[$group] ?? ucfirst($group),
                'items' => $items->map(fn (Setting $s) => [
                    'key' => $s->key,
                    'label' => $s->label,
                    'help' => $s->help,
                    'type' => $s->type,
                    'value' => $s->value,
                    'url' => $s->type === 'image' ? Settings::url($s->value) : null,
                ])->values(),
            ])
            ->sortBy(fn ($g) => array_search($g['key'], array_keys(self::GROUP_LABELS)) ?? 99)
            ->values();

        return Inertia::render('Admin/Settings/Index', [
            'groups' => $groups,
            'palette' => Theme::fromSettings(),
        ]);
    }

    public function update(UpdateSettingsRequest $request, ImageService $images): RedirectResponse
    {
        $data = $request->validated();
        $settings = Setting::all()->keyBy('key');

        DB::transaction(function () use ($data, $settings, $request, $images) {
            foreach ($data['settings'] ?? [] as $key => $value) {
                $setting = $settings[$key] ?? null;
                if (! $setting || $setting->type === 'image') {
                    continue;
                }
                if ($setting->type === 'color') {
                    $value = Theme::normalize($value);
                }
                $setting->value = $value;
                $setting->save();
            }

            foreach ($settings->where('type', 'image') as $key => $setting) {
                $file = $request->file('files.'.$key);
                $remove = (bool) ($data['remove'][$key] ?? false);

                if ($file || $remove) {
                    $images->delete($setting->value);
                    $setting->value = $file
                        ? $images->store($file, 'settings', $key === 'favicon' ? 256 : 1200)
                        : null;
                    $setting->save();
                }
            }
        });

        Settings::flush();

        return back()->with('success', 'Pengaturan disimpan.');
    }
}
