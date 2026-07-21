import katex from 'katex';
import Image from 'next/image';
import React from 'react';
import type { RichDoc } from '@/lib/types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Node = any;

function renderMarks(text: string, marks: Node[] = []): React.ReactNode {
  return marks.reduce<React.ReactNode>((acc, mark) => {
    switch (mark.type) {
      case 'bold':
        return <strong>{acc}</strong>;
      case 'italic':
        return <em>{acc}</em>;
      case 'code':
        return <code>{acc}</code>;
      case 'link':
        return (
          <a href={mark.attrs?.href} target="_blank" rel="noopener noreferrer" className="text-brand-600 underline">
            {acc}
          </a>
        );
      default:
        return acc;
    }
  }, text);
}

function renderInline(nodes: Node[] = [], keyPrefix = ''): React.ReactNode[] {
  return nodes.map((node, i) => {
    const key = `${keyPrefix}-${i}`;
    if (node.type === 'text') {
      return <React.Fragment key={key}>{renderMarks(node.text ?? '', node.marks)}</React.Fragment>;
    }
    if (node.type === 'hardBreak') {
      return <br key={key} />;
    }
    if (node.type === 'mathInline') {
      const html = katex.renderToString(node.attrs?.latex ?? '', { throwOnError: false, displayMode: false });
      // eslint-disable-next-line react/no-danger
      return <span key={key} dangerouslySetInnerHTML={{ __html: html }} />;
    }
    return null;
  });
}

export default function BlockRenderer({ doc }: { doc: RichDoc | null | undefined }) {
  if (!doc || !doc.content) return null;
  return <div className="prose-content">{renderNodes(doc.content)}</div>;
}

function renderNodes(nodes: Node[], keyPrefix = 'n'): React.ReactNode[] {
  return nodes.map((node, i) => renderNode(node, `${keyPrefix}-${i}`));
}

function renderNode(node: Node, key: string): React.ReactNode {
  switch (node.type) {
    case 'heading': {
      const level = node.attrs?.level || 2;
      const Tag = (`h${Math.min(level, 6)}` as unknown) as keyof JSX.IntrinsicElements;
      return <Tag key={key}>{renderInline(node.content, key)}</Tag>;
    }
    case 'paragraph':
      return <p key={key}>{renderInline(node.content, key)}</p>;
    case 'bulletList':
      return <ul key={key}>{renderNodes(node.content ?? [], key)}</ul>;
    case 'orderedList':
      return <ol key={key}>{renderNodes(node.content ?? [], key)}</ol>;
    case 'listItem':
      return <li key={key}>{renderNodes(node.content ?? [], key)}</li>;
    case 'blockquote':
      return <blockquote key={key}>{renderNodes(node.content ?? [], key)}</blockquote>;
    case 'codeBlock':
      return (
        <pre key={key}>
          <code>{(node.content ?? []).map((t: Node) => t.text).join('')}</code>
        </pre>
      );
    case 'image':
      return (
        <span key={key} className="block relative w-full h-72">
          <Image src={node.attrs?.src} alt={node.attrs?.alt ?? ''} fill style={{ objectFit: 'contain' }} unoptimized />
        </span>
      );
    case 'table':
      return (
        <table key={key}>
          <tbody>{renderNodes(node.content ?? [], key)}</tbody>
        </table>
      );
    case 'tableRow':
      return <tr key={key}>{renderNodes(node.content ?? [], key)}</tr>;
    case 'tableHeader':
      return <th key={key}>{renderNodes(node.content ?? [], key)}</th>;
    case 'tableCell':
      return <td key={key}>{renderNodes(node.content ?? [], key)}</td>;
    case 'mathBlock': {
      const html = katex.renderToString(node.attrs?.latex ?? '', { throwOnError: false, displayMode: true });
      // eslint-disable-next-line react/no-danger
      return <div key={key} className="math-block" dangerouslySetInnerHTML={{ __html: html }} />;
    }
    default:
      return null;
  }
}
