'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import ImageExt from '@tiptap/extension-image';
import Table from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableHeader from '@tiptap/extension-table-header';
import TableCell from '@tiptap/extension-table-cell';
import { useEffect } from 'react';
import { MathBlock, MathInline } from './editor/MathExtension';
import type { RichDoc } from '@/lib/types';

interface Props {
  content: RichDoc;
  onChange: (doc: RichDoc) => void;
}

function ToolbarButton({
  onClick,
  active,
  label,
}: {
  onClick: () => void;
  active?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-2 py-1 text-sm rounded border ${
        active ? 'bg-brand-600 text-white border-brand-600' : 'bg-white border-slate-300 hover:bg-slate-100'
      }`}
    >
      {label}
    </button>
  );
}

export default function RichTextEditor({ content, onChange }: Props) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      Link.configure({ openOnClick: false }),
      ImageExt,
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      MathBlock,
      MathInline,
    ],
    content: content && content.content ? content : { type: 'doc', content: [{ type: 'paragraph' }] },
    immediatelyRender: false,
    onUpdate: ({ editor: e }) => {
      onChange(e.getJSON() as RichDoc);
    },
    editorProps: {
      attributes: {
        class: 'prose-content border border-slate-300 rounded-b-lg p-4 bg-white min-h-[300px]',
      },
    },
  });

  // Keep editor content in sync if a different article is loaded into the
  // same mounted editor instance (e.g. navigating between articles).
  useEffect(() => {
    if (!editor) return;
    const current = JSON.stringify(editor.getJSON());
    const next = JSON.stringify(content);
    if (current !== next) {
      editor.commands.setContent(content && content.content ? content : { type: 'doc', content: [{ type: 'paragraph' }] });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor]);

  if (!editor) return <div className="text-sm text-slate-400 p-4 border rounded-lg">Loading editor…</div>;

  return (
    <div>
      <div className="flex flex-wrap gap-1 border border-slate-300 border-b-0 rounded-t-lg p-2 bg-slate-50">
        <ToolbarButton label="H1" active={editor.isActive('heading', { level: 1 })} onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} />
        <ToolbarButton label="H2" active={editor.isActive('heading', { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} />
        <ToolbarButton label="H3" active={editor.isActive('heading', { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} />
        <ToolbarButton label="B" active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()} />
        <ToolbarButton label="I" active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()} />
        <ToolbarButton label="Code" active={editor.isActive('code')} onClick={() => editor.chain().focus().toggleCode().run()} />
        <ToolbarButton label="Quote" active={editor.isActive('blockquote')} onClick={() => editor.chain().focus().toggleBlockquote().run()} />
        <ToolbarButton label="Code Block" active={editor.isActive('codeBlock')} onClick={() => editor.chain().focus().toggleCodeBlock().run()} />
        <ToolbarButton label="• List" active={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()} />
        <ToolbarButton label="1. List" active={editor.isActive('orderedList')} onClick={() => editor.chain().focus().toggleOrderedList().run()} />
        <ToolbarButton label="Indent →" onClick={() => editor.chain().focus().sinkListItem('listItem').run()} />
        <ToolbarButton label="← Outdent" onClick={() => editor.chain().focus().liftListItem('listItem').run()} />
        <ToolbarButton
          label="Link"
          active={editor.isActive('link')}
          onClick={() => {
            const url = window.prompt('URL');
            if (url) editor.chain().focus().setLink({ href: url }).run();
          }}
        />
        <ToolbarButton
          label="Image"
          onClick={() => {
            const url = window.prompt('Image URL');
            if (url) editor.chain().focus().setImage({ src: url }).run();
          }}
        />
        <ToolbarButton
          label="Table"
          onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
        />
        <ToolbarButton
          label="Σ Equation"
          onClick={() => {
            const latex = window.prompt('LaTeX (block equation)', 'E = mc^2');
            if (latex) editor.chain().focus().insertContent({ type: 'mathBlock', attrs: { latex } }).run();
          }}
        />
        <ToolbarButton
          label="Σ Inline"
          onClick={() => {
            const latex = window.prompt('LaTeX (inline)', 'x^2');
            if (latex) editor.chain().focus().insertContent({ type: 'mathInline', attrs: { latex } }).run();
          }}
        />
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
