import { Bold, Code, Italic, Link2, List, ListOrdered, Strikethrough, Underline } from 'lucide-react';
import type { ActiveFormatState, RichEditorAction } from './RichNoteEditor';

type NoteToolbarProps = {
  disabled: boolean;
  active: ActiveFormatState;
  onAction: (action: RichEditorAction) => void;
};

export function NoteToolbar({ disabled, active, onAction }: NoteToolbarProps) {
  function keepSelection(event: React.MouseEvent) {
    event.preventDefault();
  }

  return (
    <div className="notes-toolbar" role="toolbar" aria-label="Text formatting">
      <select
        className="notes-toolbar-select"
        aria-label="Text style"
        disabled={disabled}
        value={active.block}
        onChange={(event) => onAction(event.target.value as RichEditorAction)}
      >
        <option value="paragraph">Normal</option>
        <option value="h1">H1</option>
        <option value="h2">H2</option>
        <option value="code">Code</option>
      </select>

      <span className="notes-toolbar-divider" aria-hidden="true" />

      <button
        type="button"
        className={'notes-toolbar-btn' + (active.bullet ? ' is-active' : '')}
        aria-label="Bulleted list"
        aria-pressed={active.bullet}
        disabled={disabled}
        onMouseDown={keepSelection}
        onClick={() => onAction('bullet')}
      >
        <List size={15} aria-hidden="true" />
      </button>
      <button
        type="button"
        className={'notes-toolbar-btn' + (active.numbered ? ' is-active' : '')}
        aria-label="Numbered list"
        aria-pressed={active.numbered}
        disabled={disabled}
        onMouseDown={keepSelection}
        onClick={() => onAction('numbered')}
      >
        <ListOrdered size={15} aria-hidden="true" />
      </button>

      <span className="notes-toolbar-divider" aria-hidden="true" />

      <button
        type="button"
        className={'notes-toolbar-btn' + (active.bold ? ' is-active' : '')}
        aria-label="Bold"
        aria-pressed={active.bold}
        disabled={disabled}
        onMouseDown={keepSelection}
        onClick={() => onAction('bold')}
      >
        <Bold size={14} aria-hidden="true" />
      </button>
      <button
        type="button"
        className={'notes-toolbar-btn' + (active.italic ? ' is-active' : '')}
        aria-label="Italic"
        aria-pressed={active.italic}
        disabled={disabled}
        onMouseDown={keepSelection}
        onClick={() => onAction('italic')}
      >
        <Italic size={14} aria-hidden="true" />
      </button>
      <button
        type="button"
        className={'notes-toolbar-btn' + (active.underline ? ' is-active' : '')}
        aria-label="Underline"
        aria-pressed={active.underline}
        disabled={disabled}
        onMouseDown={keepSelection}
        onClick={() => onAction('underline')}
      >
        <Underline size={14} aria-hidden="true" />
      </button>
      <button
        type="button"
        className={'notes-toolbar-btn' + (active.strike ? ' is-active' : '')}
        aria-label="Strikethrough"
        aria-pressed={active.strike}
        disabled={disabled}
        onMouseDown={keepSelection}
        onClick={() => onAction('strike')}
      >
        <Strikethrough size={14} aria-hidden="true" />
      </button>

      <span className="notes-toolbar-divider" aria-hidden="true" />

      <button
        type="button"
        className="notes-toolbar-btn"
        aria-label="Insert link"
        disabled={disabled}
        onMouseDown={keepSelection}
        onClick={() => onAction('link')}
      >
        <Link2 size={14} aria-hidden="true" />
      </button>
      <button
        type="button"
        className={'notes-toolbar-btn' + (active.block === 'code' ? ' is-active' : '')}
        aria-label="Code block"
        aria-pressed={active.block === 'code'}
        disabled={disabled}
        onMouseDown={keepSelection}
        onClick={() => onAction(active.block === 'code' ? 'paragraph' : 'code')}
      >
        <Code size={14} aria-hidden="true" />
      </button>
    </div>
  );
}
