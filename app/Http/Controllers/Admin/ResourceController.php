<?php

namespace App\Http\Controllers\Admin;

use App\Admin\Resources;
use App\Http\Controllers\Controller;
use App\Services\ImageService;
use App\Support\Media;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Generic list and form screens for every module described in App\Admin\Resources.
 */
class ResourceController extends Controller
{
    public function __construct(private ImageService $images) {}

    protected function def(Request $request, string $resource): array
    {
        $def = Resources::get($resource);
        abort_unless($request->user()->can($def['permission']), 403);

        return $def;
    }

    public function index(Request $request, string $resource): Response
    {
        $def = $this->def($request, $resource);
        $q = trim((string) $request->query('q', ''));
        $query = $def['model']::query()->with($def['with'] ?? [])->withCount($def['with_count']);

        if ($q !== '') {
            $term = '%'.addcslashes(Str::limit($q, 100, ''), '%_\\').'%';
            $query->where(fn ($w) => collect($def['search'])->each(fn ($col) => $w->orWhere($col, 'like', $term)));
        }
        foreach ($def['order'] as [$col, $dir]) {
            $query->orderBy($col, $dir);
        }

        $items = $query->paginate(20)->withQueryString()->through(fn (Model $m) => [
            'id' => $m->getKey(),
            'cells' => collect($def['columns'])->map(fn ($col, $key) => $this->cell($m, $key, (array) $col))->all(),
            'view' => isset($def['view']) ? ($def['view'])($m) : null,
        ]);

        return Inertia::render('Admin/Resource/Index', [
            'def' => $this->publicDef($def),
            'items' => $items,
            'q' => $q,
        ]);
    }

    public function create(Request $request, string $resource): Response
    {
        $def = $this->def($request, $resource);
        abort_unless($def['creatable'], 404);

        $values = collect($def['fields'])->map(fn ($f) => $this->formValue($f, $f['default'] ?? null))->all();

        return Inertia::render('Admin/Resource/Form', ['def' => $this->publicDef($def, true), 'item' => null, 'values' => $values]);
    }

    public function store(Request $request, string $resource): RedirectResponse
    {
        $def = $this->def($request, $resource);
        abort_unless($def['creatable'], 404);

        $def['model']::create($this->validated($request, $def));

        return redirect()->route('admin.resource.index', $resource)->with('success', ucfirst($def['singular']).' berhasil ditambahkan.');
    }

    public function edit(Request $request, string $resource, int $id): Response
    {
        $def = $this->def($request, $resource);
        $item = $def['model']::findOrFail($id);

        $values = collect($def['fields'])->map(fn ($f, $name) => $this->formValue($f, $item->getAttribute($name)))->all();

        return Inertia::render('Admin/Resource/Form', [
            'def' => $this->publicDef($def, true),
            'item' => ['id' => $item->getKey(), 'view' => isset($def['view']) ? ($def['view'])($item) : null],
            'values' => $values,
        ]);
    }

    public function update(Request $request, string $resource, int $id): RedirectResponse
    {
        $def = $this->def($request, $resource);
        $item = $def['model']::findOrFail($id);
        $item->update($this->validated($request, $def, $item));

        return redirect()->route('admin.resource.index', $resource)->with('success', ucfirst($def['singular']).' berhasil disimpan.');
    }

    public function destroy(Request $request, string $resource, int $id): RedirectResponse
    {
        $def = $this->def($request, $resource);
        $item = $def['model']::findOrFail($id);

        foreach ($def['fields'] as $name => $field) {
            if (in_array($field['type'], ['image', 'file'], true)) {
                $this->images->delete($item->getAttribute($name));
            }
        }
        $item->delete();

        return redirect()->route('admin.resource.index', $resource)->with('success', ucfirst($def['singular']).' dihapus.');
    }

    /** The parts of a definition the browser needs: no model class, no rules, options resolved. */
    protected function publicDef(array $def, bool $withFields = false): array
    {
        $out = [
            'key' => $def['key'],
            'label' => $def['label'],
            'singular' => $def['singular'],
            'creatable' => $def['creatable'],
            'columns' => collect($def['columns'])->map(fn ($c, $key) => ['key' => $key, 'label' => ((array) $c)[0], 'type' => ((array) $c)[1] ?? 'text'])->values(),
        ];
        if ($withFields) {
            $out['fields'] = collect($def['fields'])->map(fn ($f, $name) => [
                'name' => $name,
                'type' => $f['type'],
                'label' => $f['label'],
                'hint' => $f['hint'] ?? null,
                'required' => str_contains($f['rules'], 'required'),
                'span' => $f['span'] ?? in_array($f['type'], ['html', 'textarea'], true),
                'options' => isset($f['options']) ? collect(value($f['options']))->map(fn ($label, $value) => ['value' => (string) $value, 'label' => $label])->values() : null,
                'on' => $f['on'] ?? null,
                'off' => $f['off'] ?? null,
                'prefix' => $f['prefix'] ?? null,
                'accept' => $f['type'] === 'file' ? '.'.($f['accept'] ?? 'pdf') : ($f['type'] === 'image' ? 'image/png,image/jpeg,image/webp' : null),
            ])->values();
        }

        return $out;
    }

    protected function cell(Model $m, string $key, array $col): mixed
    {
        $type = $col[1] ?? 'text';
        $value = data_get($m, $key);

        return match ($type) {
            'image' => Media::url($value),
            'bool' => (bool) $value,
            'date' => $value ? Carbon::parse($value)->toDateString() : null,
            'datetime' => $value ? Carbon::parse($value)->toIso8601String() : null,
            default => is_scalar($value) || $value === null ? $value : (string) $value,
        };
    }

    protected function formValue(array $field, mixed $value): mixed
    {
        return match ($field['type']) {
            'image', 'file' => ['path' => $value, 'url' => Media::url($value)],
            'boolean' => (bool) $value,
            'date' => $value ? Carbon::parse($value)->format('Y-m-d') : '',
            'datetime' => $value ? Carbon::parse($value)->timezone(config('app.timezone'))->format('Y-m-d\TH:i') : '',
            default => $value === null ? '' : (string) $value,
        };
    }

    /** Splits a rule string on "|" but keeps a trailing regex (which may itself contain "|") whole. */
    public static function rules(string $rules, ?Model $item): array
    {
        $rules = str_replace('{id}', (string) ($item?->getKey() ?? 'NULL'), $rules);
        $regex = null;
        if (($pos = strpos($rules, 'regex:')) !== false) {
            $regex = substr($rules, $pos);
            $rules = rtrim(substr($rules, 0, $pos), '|');
        }

        return array_values(array_filter([...explode('|', $rules), $regex]));
    }

    protected function validated(Request $request, array $def, ?Model $item = null): array
    {
        $rules = [];
        foreach ($def['fields'] as $name => $field) {
            if (in_array($field['type'], ['image', 'file'], true)) {
                $rules["{$name}_file"] = $field['type'] === 'image'
                    ? ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:5120']
                    : ['nullable', 'file', 'mimes:'.($field['accept'] ?? 'pdf'), 'max:20480'];
                $rules["{$name}_remove"] = ['nullable', 'boolean'];

                continue;
            }
            $rules[$name] = static::rules($field['rules'], $item);
        }

        $data = $request->validate($rules);

        foreach ($def['fields'] as $name => $field) {
            $type = $field['type'];
            if (in_array($type, ['image', 'file'], true)) {
                unset($data["{$name}_file"], $data["{$name}_remove"]);
                $old = $item?->getAttribute($name);
                if ($request->hasFile("{$name}_file")) {
                    $this->images->delete($old);
                    $file = $request->file("{$name}_file");
                    $data[$name] = $type === 'image'
                        ? $this->images->store($file, $field['dir'], $field['max'] ?? 1600)
                        : $file->storeAs($field['dir'], Str::uuid().'.'.strtolower($file->getClientOriginalExtension()), 'public');
                } elseif ($request->boolean("{$name}_remove")) {
                    $this->images->delete($old);
                    $data[$name] = null;
                }

                continue;
            }
            if ($type === 'boolean') {
                $data[$name] = $request->boolean($name);
            }
            if ($type === 'html' && isset($data[$name])) {
                $data[$name] = clean($data[$name]);
            }
            if ($type === 'select' && ($data[$name] ?? null) === '') {
                $data[$name] = null;
            }
            if ($type === 'slug') {
                $source = $data[$field['from'] ?? 'title'] ?? '';
                $data[$name] = $this->uniqueSlug($def['model'], $name, Str::slug($data[$name] ?: $source) ?: Str::random(8), $item);
            }
        }

        return $data;
    }

    protected function uniqueSlug(string $model, string $column, string $slug, ?Model $item): string
    {
        $base = Str::limit($slug, 110, '');
        $candidate = $base;
        for ($i = 2; $model::where($column, $candidate)->when($item, fn ($q) => $q->whereKeyNot($item->getKey()))->exists(); $i++) {
            $candidate = "{$base}-{$i}";
        }

        return $candidate;
    }
}
