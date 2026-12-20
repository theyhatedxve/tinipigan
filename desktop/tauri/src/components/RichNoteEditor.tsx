import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { editorDomToMarkdown, markdownToEditorHtml } from './richHtml';

export type RichEditorAction =
  | 'h1'
  | 'h2'
  | 'paragraph'
  | 'bullet'
  | 'numbered'
  | 'code'
  | 'bold'
  | 'italic'
  | 'underline'
  | 'strike'
  | 'link';

export type ActiveFormatState = {
  block: 'paragraph' | 'h1' | 'h2' | 'code';
  bullet: boolean;
  numbered: boolean;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strike: boolean;
};

export const EMPTY_ACTIVE_FORMAT: ActiveFormatState = {
  block: 'paragraph',
  bullet: false,
  numbered: false,
  bold: false,
  italic: false,
  underline: false,
  strike: false,
};

export type RichNoteEditorHandle = {
  runAction: (action: RichEditorAction) => void;
  focus: () => void;
};

type RichNoteEditorProps = {
  contentKey: string;
  initialMarkdown: string;
  disabled: boolean;
  onChange: (markdown: string) => void;
  onFormatStateChange: (state: ActiveFormatState) => void;
};

function readActiveFormat(root: HTMLElement | null): ActiveFormatState {
  if (!root) return EMPTY_ACTIVE_FORMAT;
  const selection = document.getSelection();
  if (!selection || !selection.anchorNode || !root.contains(selection.anchorNode)) {
    return EMPTY_ACTIVE_FORMAT;
  }
  const blockValue = String(document.queryCommandValue('formatBlock') || '').toLowerCase();
  const block = blockValue.includes('h1')
    ? 'h1'
    : blockValue.includes('h2')
      ? 'h2'
      : blockValue.includes('pre')
        ? 'code'
        : 'paragraph';

  return {
    block,
    bullet: document.queryCommandState('insertUnorderedList'),
    numbered: document.queryCommandState('insertOrderedList'),
    bold: document.queryCommandState('bold'),
    italic: document.queryCommandState('italic'),
    underline: document.queryCommandState('underline'),
    strike: document.queryCommandState('strikeThrough'),
  };
}

export const RichNoteEditor = forwardRef<RichNoteEditorHandle, RichNoteEditorProps>(
  function RichNoteEditor({ contentKey, initialMarkdown, disabled, onChange, onFormatStateChange }, ref) {
    const editorRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      const el = editorRef.current;
      if (!el) return;
      el.innerHTML = markdownToEditorHtml(initialMarkdown);
    }, [contentKey]); // Only reset DOM when switching/discarding notes.

    useEffect(() => {
      function handleSelection() {
        onFormatStateChange(readActiveFormat(editorRef.current));
      }
      document.addEventListener('selectionchange', handleSelection);
      return () => document.removeEventListener('selectionchange', handleSelection);
    }, [onFormatStateChange]);

    function emitChange() {
      const el = editorRef.current;
      if (!el) return;
      onChange(editorDomToMarkdown(el));
      onFormatStateChange(readActiveFormat(el));
    }

    function execute(action: RichEditorAction) {
      const el = editorRef.current;
      if (!el || disabled) return;
      el.focus();

      switch (action) {
        case 'h1':
          document.execCommand('formatBlock', false, 'h1');
          break;
        case 'h2':
          document.execCommand('formatBlock', false, 'h2');
          break;
        case 'paragraph':
          document.execCommand('formatBlock', false, 'p');
          break;
        case 'code':
          document.execCommand('formatBlock', false, 'pre');
          break;
        case 'bullet':
          document.execCommand('insertUnorderedList');
          break;
        case 'numbered':
          document.execCommand('insertOrderedList');
          break;
        case 'bold':
          document.execCommand('bold');
          break;
        case 'italic':
          document.execCommand('italic');
          break;
        case 'underline':
          document.execCommand('underline');
          break;
        case 'strike':
          document.execCommand('strikeThrough');
          break;
        case 'link': {
          const url = window.prompt('Enter URL', 'https://');
          if (url && url.trim()) document.execCommand('createLink', false, url.trim());
          break;
        }
      }

      emitChange();
    }

    useImperativeHandle(ref, () => ({
      runAction: execute,
      focus: () => editorRef.current?.focus(),
    }));

    return (
      <div
        ref={editorRef}
        className="notes-rich-editor"
        contentEditable={!disabled}
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Note content"
        data-placeholder="Start writing your note…"
        onInput={emitChange}
        onKeyUp={() => onFormatStateChange(readActiveFormat(editorRef.current))}
        onMouseUp={() => onFormatStateChange(readActiveFormat(editorRef.current))}
      />
    );
  },
);
