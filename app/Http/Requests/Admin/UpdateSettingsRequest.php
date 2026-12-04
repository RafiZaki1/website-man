<?php

namespace App\Http\Requests\Admin;

use App\Models\Setting;
use App\Support\Theme;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class UpdateSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('settings.manage') ?? false;
    }

    /**
     * Rules are built from each setting's type so new settings need no code change.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $rules = [
            'settings' => ['array'],
            'files' => ['array'],
            'remove' => ['array'],
            'remove.*' => ['boolean'],
        ];

        foreach (Setting::all(['key', 'type']) as $s) {
            $field = 'settings.'.$s->key;
            $rules[$field] = match ($s->type) {
                'color' => ['nullable', 'regex:/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/'],
                'url' => ['nullable', 'string', 'max:500', 'regex:/^(https?:\/\/|\/)/i'],
                'email' => ['nullable', 'email', 'max:255'],
                'tel' => ['nullable', 'string', 'max:30', 'regex:/^[0-9+\-\s()]+$/'],
                'textarea' => ['nullable', 'string', 'max:5000'],
                'boolean' => ['nullable', 'boolean'],
                'image' => ['prohibited'],
                default => ['nullable', 'string', 'max:255'],
            };

            if ($s->type === 'image') {
                $rules['files.'.$s->key] = ['nullable', 'file', 'max:2048', 'mimes:png,jpg,jpeg,webp,svg,ico'];
            }
        }

        // Theme colours must always be set.
        $rules['settings.theme_primary'][0] = 'required';
        $rules['settings.theme_accent'][0] = 'required';

        return $rules;
    }

    /** Reject palettes whose key text pairs fall below WCAG AA (4.5:1). */
    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $v) {
            if ($v->errors()->hasAny(['settings.theme_primary', 'settings.theme_accent'])) {
                return;
            }
            $pal = Theme::palette($this->input('settings.theme_primary'), $this->input('settings.theme_accent'));

            if (Theme::contrast('#ffffff', $pal['p']) < 4.5 || Theme::contrast('#ffffff', $pal['m']) < 4.5) {
                $v->errors()->add('settings.theme_primary', 'Warna utama terlalu terang: teks putih di atasnya kurang dari 4.5:1. Pilih warna yang lebih gelap.');
            }
            if (Theme::contrast($pal['d'], $pal['a']) < 4.5) {
                $v->errors()->add('settings.theme_accent', 'Warna aksen terlalu gelap: teks gelap di atasnya kurang dari 4.5:1. Pilih warna yang lebih terang.');
            }
        });
    }

    public function messages(): array
    {
        return [
            'settings.*.regex' => 'Format tidak valid.',
            'files.*.mimes' => 'Gunakan PNG, JPG, WebP, SVG, atau ICO.',
            'files.*.max' => 'Ukuran maksimal 2 MB.',
        ];
    }
}
