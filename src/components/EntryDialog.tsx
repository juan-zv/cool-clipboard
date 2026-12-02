import { useEffect, useRef, useState } from 'react';
import { saveEntry } from '../db/repo';
import type { ClipNode } from '../db/db';
import { useDeleteNode } from '../hooks/useDeleteNode';

interface EntryDialogProps {
  node: ClipNode | null;
  onClose: () => void;
}

/** Editing a response is the only place a body can be typed, so it lives in a sheet. */
export function EntryDialog({ node, onClose }: EntryDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [saving, setSaving] = useState(false);
  const remove = useDeleteNode();

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;

    if (node) {
      setTitle(node.title);
      setBody(node.body);
      if (!element.open) element.showModal();
    } else if (element.open) {
      element.close();
    }
  }, [node]);

  const save = async () => {
    if (!node) return;
    setSaving(true);
    await saveEntry(node.id, title, body);
    setSaving(false);
    onClose();
  };

  return (
    <dialog
      ref={dialog}
      className="sheet"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <form
        className="sheet__inner"
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <h2 className="sheet__title">Edit response</h2>
        <p className="hint">
          The body is what lands on the clipboard. Plain text only — pasting into Word or Slack keeps
          its own formatting.
        </p>

        <label className="field">
          <span className="field__label">Label</span>
          <input
            className="field__input"
            value={title}
            maxLength={80}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Refund approved"
          />
        </label>

        <label className="field">
          <span className="field__label">Text to copy</span>
          <textarea
            className="field__input field__input--area"
            value={body}
            rows={8}
            onChange={(event) => setBody(event.target.value)}
            placeholder="Paste the response here…"
            autoFocus
          />
        </label>

        <div className="sheet__actions">
          <button
            type="button"
            className="btn btn--danger"
            onClick={async () => {
              if (!node) return;
              await remove(node);
              onClose();
            }}
          >
            Delete
          </button>
          <span className="sheet__spacer" />
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
