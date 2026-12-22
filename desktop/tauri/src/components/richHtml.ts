import {
  EMPTY_INLINE_FORMAT,
  parseMarkdownToBlocks,
  serializeBlocksToMarkdown,
  type InlineFormat,
  type RichBlockType,
  type RichNoteBlock,
  type RichSpan,
} from '@mobile-logic/notes/richBlocks';

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function spansToHtml(spans: RichSpan[]): string {
  return spans
    .map((span) => {
      let html = escapeHtml(span.text);
      if (span.bold) html = `<strong>${html}</strong>`;
      if (span.italic) html = `<em>${html}</em>`;
      if (span.underline) html = `<u>${html}</u>`;
      if (span.strike) html = `<s>${html}</s>`;
      return html;
    })
    .join('');
}

export function markdownToEditorHtml(markdown: string): string {
  const blocks = parseMarkdownToBlocks(markdown);
  const parts: string[] = [];
  let i = 0;

  while (i < blocks.length) {
    const block = blocks[i];
    if (block.type === 'bullet' || block.type === 'numbered') {
      const tag = block.type === 'bullet' ? 'ul' : 'ol';
      const items: string[] = [];
      while (i < blocks.length && blocks[i].type === block.type) {
        items.push(`<li>${spansToHtml(blocks[i].spans) || '<br>'}</li>`);
        i += 1;
      }
      parts.push(`<${tag}>${items.join('')}</${tag}>`);
      continue;
    }

    const inner = spansToHtml(block.spans) || '<br>';
    if (block.type === 'h1') parts.push(`<h1>${inner}</h1>`);
    else if (block.type === 'h2') parts.push(`<h2>${inner}</h2>`);
    else if (block.type === 'code') parts.push(`<pre><code>${escapeHtml(block.spans.map((s) => s.text).join('')) || '<br>'}</code></pre>`);
    else parts.push(`<p>${inner}</p>`);
    i += 1;
  }

  return parts.join('') || '<p><br></p>';
}

function collectSpans(node: Node, fmt: InlineFormat, out: RichSpan[]): void {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent ?? '';
    if (text) out.push({ text, ...fmt });
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return;

  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();
  if (tag === 'br') return;

  const nextFmt: InlineFormat = {
    bold: fmt.bold || tag === 'b' || tag === 'strong' || el.style.fontWeight === 'bold' || Number(el.style.fontWeight) >= 600,
    italic: fmt.italic || tag === 'i' || tag === 'em' || el.style.fontStyle === 'italic',
    underline: fmt.underline || tag === 'u' || el.style.textDecoration.includes('underline'),
    strike: fmt.strike || tag === 's' || tag === 'strike' || tag === 'del' || el.style.textDecoration.includes('line-through'),
  };

  for (const child of el.childNodes) {
    collectSpans(child, nextFmt, out);
  }
}

function elementToBlock(type: RichBlockType, el: HTMLElement, idx: number): RichNoteBlock {
  if (type === 'code') {
    const text = (el.textContent ?? '').replace(/\n/g, ' ');
    return { id: `dom_${idx}`, type, spans: text ? [{ text, ...EMPTY_INLINE_FORMAT }] : [] };
  }
  const spans: RichSpan[] = [];
  collectSpans(el, EMPTY_INLINE_FORMAT, spans);
  return { id: `dom_${idx}`, type, spans };
}

export function editorDomToMarkdown(root: HTMLElement): string {
  const blocks: RichNoteBlock[] = [];

  for (const child of root.childNodes) {
    if (child.nodeType === Node.TEXT_NODE) {
      const text = child.textContent ?? '';
      if (text.trim()) {
        blocks.push({ id: `dom_${blocks.length}`, type: 'paragraph', spans: [{ text, ...EMPTY_INLINE_FORMAT }] });
      }
      continue;
    }
    if (child.nodeType !== Node.ELEMENT_NODE) continue;

    const el = child as HTMLElement;
    const tag = el.tagName.toLowerCase();
    if (tag === 'ul' || tag === 'ol') {
      const listType: RichBlockType = tag === 'ul' ? 'bullet' : 'numbered';
      for (const li of el.querySelectorAll(':scope > li')) {
        blocks.push(elementToBlock(listType, li as HTMLElement, blocks.length));
      }
    } else if (tag === 'h1') {
      blocks.push(elementToBlock('h1', el, blocks.length));
    } else if (tag === 'h2' || tag === 'h3') {
      blocks.push(elementToBlock('h2', el, blocks.length));
    } else if (tag === 'pre' || tag === 'code') {
      blocks.push(elementToBlock('code', el, blocks.length));
    } else {
      blocks.push(elementToBlock('paragraph', el, blocks.length));
    }
  }

  return serializeBlocksToMarkdown(blocks);
}
