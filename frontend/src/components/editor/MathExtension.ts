import { Node, mergeAttributes } from '@tiptap/core';
import katex from 'katex';

function renderKatex(latex: string, displayMode: boolean) {
  try {
    return katex.renderToString(latex || '', { throwOnError: false, displayMode });
  } catch {
    return `<span class="text-red-500">Invalid LaTeX</span>`;
  }
}

// A block-level math node. Editing is intentionally simple (click -> prompt
// with the raw LaTeX source) rather than a full WYSIWYG equation builder -
// this keeps the editor dependency surface small while still giving admins
// a first-class way to add equations to structured documentation.
export const MathBlock = Node.create({
  name: 'mathBlock',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() {
    return { latex: { default: '' } };
  },
  parseHTML() {
    return [{ tag: 'div[data-type="math-block"]' }];
  },
  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'math-block' })];
  },
  addNodeView() {
    return ({ node, getPos, editor }) => {
      const dom = document.createElement('div');
      dom.className = 'math-block cursor-pointer border border-dashed border-slate-300 rounded-md p-2 my-2';
      dom.innerHTML = renderKatex(node.attrs.latex, true);
      dom.title = 'Click to edit LaTeX';
      dom.addEventListener('click', () => {
        const next = window.prompt('LaTeX source', node.attrs.latex);
        if (next === null) return;
        const pos = typeof getPos === 'function' ? getPos() : undefined;
        if (pos === undefined) return;
        editor.commands.command(({ tr }) => {
          tr.setNodeMarkup(pos, undefined, { latex: next });
          return true;
        });
      });
      return { dom };
    };
  },
});

export const MathInline = Node.create({
  name: 'mathInline',
  group: 'inline',
  inline: true,
  atom: true,
  addAttributes() {
    return { latex: { default: '' } };
  },
  parseHTML() {
    return [{ tag: 'span[data-type="math-inline"]' }];
  },
  renderHTML({ HTMLAttributes }) {
    return ['span', mergeAttributes(HTMLAttributes, { 'data-type': 'math-inline' })];
  },
  addNodeView() {
    return ({ node, getPos, editor }) => {
      const dom = document.createElement('span');
      dom.className = 'cursor-pointer';
      dom.innerHTML = renderKatex(node.attrs.latex, false);
      dom.title = 'Click to edit LaTeX';
      dom.addEventListener('click', () => {
        const next = window.prompt('LaTeX source', node.attrs.latex);
        if (next === null) return;
        const pos = typeof getPos === 'function' ? getPos() : undefined;
        if (pos === undefined) return;
        editor.commands.command(({ tr }) => {
          tr.setNodeMarkup(pos, undefined, { latex: next });
          return true;
        });
      });
      return { dom };
    };
  },
});
