import { useCallback, useState } from 'react';
import type { ClipNode } from '../db/db';
import { moveAmong } from '../db/repo';

export interface DragProps {
  dragging: boolean;
  dropTarget: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
  onDragOver: () => void;
  onDrop: () => void;
}

/**
 * Sibling reordering, one level at a time. Dropping a node on another moves it
 * into that slot and rewrites the whole sibling list's order.
 */
export function useReorder(siblings: ClipNode[]): (node: ClipNode) => DragProps {
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

  return useCallback(
    (node: ClipNode): DragProps => ({
      dragging: dragId === node.id,
      dropTarget: overId === node.id && dragId !== null && dragId !== node.id,
      onDragStart: () => setDragId(node.id),
      onDragEnd: () => {
        setDragId(null);
        setOverId(null);
      },
      onDragOver: () => setOverId(node.id),
      onDrop: () => {
        const moved = dragId;
        setDragId(null);
        setOverId(null);
        if (!moved || moved === node.id) return;

        const targetIndex = siblings.findIndex((sibling) => sibling.id === node.id);
        if (targetIndex < 0) return;
        void moveAmong(siblings, moved, targetIndex);
      },
    }),
    [siblings, dragId, overId],
  );
}
