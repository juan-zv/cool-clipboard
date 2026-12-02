import { Copy } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { ClipNode } from '../db/db';
import { swatchVar } from '../lib/palette';
import { useUi } from '../ui/UiContext';

interface EntryCardProps {
  node: ClipNode;
  copied: boolean;
  onCopy: () => void;
  onEdit: () => void;
  onDelete: () => void;
  dragging?: boolean;
  dropTarget?: boolean;
  onDragStart?: () => void;
  onDragEnd?: () => void;
  onDragOver?: () => void;
  onDrop?: () => void;
}

export function EntryCard({
  node,
  copied,
  onCopy,
  onEdit,
  onDelete,
  dragging = false,
  dropTarget = false,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDrop,
}: EntryCardProps) {
  const { editMode } = useUi();
  const hasText = node.body.trim().length > 0;

  return (
    <div className={`entry ${dropTarget ? 'is-drop-target' : ''}`}>
      <button
        type="button"
        data-nav-item
        draggable={editMode}
        className={`entry__target ${copied ? 'is-copied' : ''} ${dragging ? 'is-dragging' : ''} ${
          hasText ? '' : 'is-empty'
        }`}
        onClick={() => (editMode ? onEdit() : onCopy())}
        onKeyDown={(event) => {
          if (editMode && (event.key === 'Delete' || event.key === 'Backspace')) {
            event.preventDefault();
            onDelete();
          }
        }}
        onDragStart={(event) => {
          event.dataTransfer.setData('text/plain', node.id);
          event.dataTransfer.effectAllowed = 'move';
          onDragStart?.();
        }}
        onDragEnd={() => onDragEnd?.()}
        onDragOver={(event) => {
          if (!editMode) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = 'move';
          onDragOver?.();
        }}
        onDrop={(event) => {
          if (!editMode) return;
          event.preventDefault();
          event.stopPropagation();
          onDrop?.();
        }}
        aria-label={
          editMode
            ? `Edit response ${node.title}`
            : hasText
              ? `Copy ${node.title} to the clipboard`
              : `Edit ${node.title} — it has no text yet`
        }
      >
        <span className="entry__pill" style={{ '--shape': swatchVar(node.color) } as CSSProperties}>
          {node.title}
        </span>
        <span className="entry__body">
          {hasText ? node.body : 'No text yet. Open edit mode to paste it in.'}
        </span>
        <span className="entry__foot">
          {editMode ? (
            'Edit'
          ) : (
            <>
              <Copy size={13} strokeWidth={2} aria-hidden /> Copy
            </>
          )}
        </span>
      </button>
    </div>
  );
}
