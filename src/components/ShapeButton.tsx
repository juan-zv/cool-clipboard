import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { ClipNode } from '../db/db';
import { nextPaletteKey, swatchVar, type PaletteKey } from '../lib/palette';
import { useUi } from '../ui/UiContext';

interface ShapeButtonProps {
  node: ClipNode;
  size: 'section' | 'subsection';
  onOpen: () => void;
  onRename: (title: string) => void;
  onColor: (color: PaletteKey) => void;
  onDelete: () => void;
  dragging?: boolean;
  dropTarget?: boolean;
  onDragStart?: () => void;
  onDragEnd?: () => void;
  onDragOver?: () => void;
  onDrop?: () => void;
}

export function ShapeButton({
  node,
  size,
  onOpen,
  onRename,
  onColor,
  onDelete,
  dragging = false,
  dropTarget = false,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDrop,
}: ShapeButtonProps) {
  const { editMode, focusedId, setFocusedId } = useUi();
  const [editing, setEditing] = useState(false);
  const cancelled = useRef(false);

  useEffect(() => {
    if (editMode && focusedId === node.id) {
      setEditing(true);
      setFocusedId(null);
    }
  }, [editMode, focusedId, node.id, setFocusedId]);

  const commit = (value: string) => {
    setEditing(false);
    if (cancelled.current) {
      cancelled.current = false;
      return;
    }
    if (value.trim() && value.trim() !== node.title) onRename(value.trim());
  };

  const typeStep = node.title.length > 46 ? 'xs' : node.title.length > 26 ? 'sm' : 'md';
  const shellClass = `shape-wrap shape-wrap--${size}`;
  const shellStyle = { '--shape': swatchVar(node.color) } as CSSProperties;

  if (editing) {
    return (
      <div className={shellClass}>
        <form
          className={`shape shape--${size} shape--editing`}
          style={shellStyle}
          onSubmit={(event) => {
            event.preventDefault();
            const input = event.currentTarget.querySelector('input');
            commit(input?.value ?? node.title);
          }}
        >
          <input
            className="shape__input"
            defaultValue={node.title}
            autoFocus
            maxLength={80}
            aria-label={`Rename ${node.title}`}
            onFocus={(event) => event.currentTarget.select()}
            onBlur={(event) => commit(event.currentTarget.value)}
            onKeyDown={(event) => {
              event.stopPropagation();
              if (event.key === 'Escape') {
                cancelled.current = true;
                setEditing(false);
              }
            }}
          />
        </form>
      </div>
    );
  }

  return (
    <div className={`${shellClass} ${dropTarget ? 'is-drop-target' : ''}`} style={shellStyle}>
      <button
        type="button"
        data-nav-item
        draggable={editMode}
        className={`shape shape--${size} shape--text-${typeStep} ${editMode ? 'shape--editable' : ''} ${
          dragging ? 'is-dragging' : ''
        }`}
        title={node.title}
        onClick={() => (editMode ? setEditing(true) : onOpen())}
        onKeyDown={(event) => {
          if (editMode && (event.key === 'Delete' || event.key === 'Backspace')) {
            event.preventDefault();
            onDelete();
          }
        }}
        onDragStart={(event) => {
          if (!editMode) {
            event.preventDefault();
            return;
          }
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
        aria-label={editMode ? `Rename ${node.title}` : `Open ${node.title}`}
      >
        <span className="shape__label">{node.title}</span>
      </button>

      {editMode && (
        <button
          type="button"
          className="swatch"
          onClick={() => onColor(nextPaletteKey(node.color))}
          aria-label={`Change colour of ${node.title}`}
          title="Change colour"
        >
          <span className="swatch__dot" />
        </button>
      )}
    </div>
  );
}
