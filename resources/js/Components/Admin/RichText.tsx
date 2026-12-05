import Icon from '@/Components/Icon';
import Image from '@tiptap/extension-image';
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import axios from 'axios';
import { useRef, useState, type ReactNode } from 'react';

/**
 * Rich text for news and pages. Produces plain semantic HTML (headings, lists, quotes, links, images)
 * that the server runs through HTML Purifier again on save.
 */
export default function RichText({ id, value, onChange, invalid = false }: { id: string; value: string; onChange: (html: string) => void; invalid?: boolean }) {
    const fileRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                heading: { levels: [2, 3] },
                code: false,
                codeBlock: false,
                link: { openOnClick: false, autolink: true, defaultProtocol: 'https', HTMLAttributes: { rel: 'noopener noreferrer' } },
            }),
            Image.configure({ HTMLAttributes: { loading: 'lazy' } }),
        ],
        content: value,
        immediatelyRender: true,
        editorProps: {
            attributes: {
                id,
                class: 'prose-article min-h-[360px] max-w-none px-5 py-4 focus:outline-none',
                'aria-label': 'Isi',
                role: 'textbox',
                'aria-multiline': 'true',
            },
        },
        onUpdate: ({ editor }) => onChange(editor.isEmpty ? '' : editor.getHTML()),
    });

    const state = useEditorState({
        editor,
        selector: ({ editor: e }) => ({
            h2: e?.isActive('heading', { level: 2 }) ?? false,
            h3: e?.isActive('heading', { level: 3 }) ?? false,
            bold: e?.isActive('bold') ?? false,
            italic: e?.isActive('italic') ?? false,
            ul: e?.isActive('bulletList') ?? false,
            ol: e?.isActive('orderedList') ?? false,
            quote: e?.isActive('blockquote') ?? false,
            link: e?.isActive('link') ?? false,
            canUndo: e?.can().undo() ?? false,
            canRedo: e?.can().redo() ?? false,
        }),
    });

    const setLink = (e: Editor) => {
        const prev = e.getAttributes('link').href as string | undefined;
        const url = window.prompt('Alamat tautan (kosongkan untuk menghapus tautan):', prev ?? 'https://');
        if (url === null) return;
        if (!url.trim() || url === 'https://') {
            e.chain().focus().extendMarkRange('link').unsetLink().run();
            return;
        }
        if (!/^(https?:\/\/|\/|mailto:)/i.test(url.trim())) {
            setError('Tautan harus diawali https://, / atau mailto:');
            return;
        }
        e.chain().focus().extendMarkRange('link').setLink({ href: url.trim() }).run();
    };

    const upload = async (file: File) => {
        if (!editor) return;
        setError(null);
        setUploading(true);
        try {
            const body = new FormData();
            body.append('image', file);
            const { data } = await axios.post<{ url: string }>(route('admin.editor.image'), body);
            const alt = window.prompt('Keterangan gambar (untuk pembaca layar):', '') ?? '';
            editor.chain().focus().setImage({ src: data.url, alt }).run();
        } catch (err) {
            const msg = axios.isAxiosError(err) ? err.response?.data?.errors?.image?.[0] ?? err.response?.data?.message : null;
            setError(msg ?? 'Gambar gagal diunggah. Coba lagi.');
        } finally {
            setUploading(false);
            if (fileRef.current) fileRef.current.value = '';
        }
    };

    if (!editor) return null;
    const run = (fn: (c: ReturnType<Editor['chain']>) => ReturnType<Editor['chain']>) => fn(editor.chain().focus()).run();

    return (
        <div className={`overflow-hidden rounded-[10px] border bg-white focus-within:ring-[3px] focus-within:ring-p/15 ${invalid ? 'border-red-600' : 'border-ln focus-within:border-p'}`}>
            <div role="toolbar" aria-label="Format teks" aria-controls={id} className="flex flex-wrap items-center gap-0.5 border-b border-ln bg-g/60 px-2 py-1.5">
                <Tool label="Judul bagian" active={state?.h2} onClick={() => run((c) => c.toggleHeading({ level: 2 }))}>H2</Tool>
                <Tool label="Subjudul" active={state?.h3} onClick={() => run((c) => c.toggleHeading({ level: 3 }))}>H3</Tool>
                <Sep />
                <Tool label="Tebal" active={state?.bold} onClick={() => run((c) => c.toggleBold())}><b>B</b></Tool>
                <Tool label="Miring" active={state?.italic} onClick={() => run((c) => c.toggleItalic())}><i className="font-serif">I</i></Tool>
                <Tool label="Tautan" active={state?.link} onClick={() => setLink(editor)}><Icon name="link" size={17} /></Tool>
                <Sep />
                <Tool label="Daftar berbutir" active={state?.ul} onClick={() => run((c) => c.toggleBulletList())}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r="1" fill="currentColor" /><circle cx="4.5" cy="12" r="1" fill="currentColor" /><circle cx="4.5" cy="18" r="1" fill="currentColor" /></svg>
                </Tool>
                <Tool label="Daftar bernomor" active={state?.ol} onClick={() => run((c) => c.toggleOrderedList())}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M10 6h10M10 12h10M10 18h10" /><path d="M4 4.5h1.5V9M3.5 9h3.5M3.5 14.5c.5-.8 3-1 3 .6 0 1-3 2-3 3.4h3.2" strokeWidth="1.4" /></svg>
                </Tool>
                <Tool label="Kutipan" active={state?.quote} onClick={() => run((c) => c.toggleBlockquote())}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 7h4v4c0 3-1.5 5-4 6l-.6-1c1.6-.9 2.4-2.2 2.5-4H7Zm8 0h4v4c0 3-1.5 5-4 6l-.6-1c1.6-.9 2.4-2.2 2.5-4H15Z" /></svg>
                </Tool>
                <Tool label={uploading ? 'Mengunggah gambar' : 'Sisipkan gambar'} onClick={() => fileRef.current?.click()} disabled={uploading}>
                    {uploading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-p border-t-transparent" /> : <Icon name="image" size={18} />}
                </Tool>
                <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
                <Sep />
                <Tool label="Urungkan" onClick={() => run((c) => c.undo())} disabled={!state?.canUndo}><Icon name="arrowLeft" size={17} /></Tool>
                <Tool label="Ulangi" onClick={() => run((c) => c.redo())} disabled={!state?.canRedo}><Icon name="arrowRight" size={17} /></Tool>
            </div>
            <EditorContent editor={editor} />
            {error && <p role="alert" className="border-t border-ln bg-red-50 px-4 py-2 text-sm font-semibold text-red-800">{error}</p>}
        </div>
    );
}

function Tool({ label, active = false, disabled = false, onClick, children }: { label: string; active?: boolean; disabled?: boolean; onClick: () => void; children: ReactNode }) {
    return (
        <button type="button" onClick={onClick} disabled={disabled} aria-label={label} title={label} aria-pressed={active}
            className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-bold transition-colors disabled:opacity-40 ${
                active ? 'bg-p text-white' : 'text-d hover:bg-t'
            }`}>
            {children}
        </button>
    );
}

const Sep = () => <span aria-hidden="true" className="mx-1 h-5 w-px bg-ln" />;
