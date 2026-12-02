import { useCallback } from 'react';
import { deleteSubtree, restoreNodes } from '../db/repo';
import type { ClipNode } from '../db/db';
import { useUi } from '../ui/UiContext';

export function useDeleteNode(): (node: ClipNode) => Promise<void> {
  const { showToast } = useUi();

  return useCallback(
    async (node: ClipNode) => {
      const removed = await deleteSubtree(node.id);
      if (removed.length === 0) return;

      showToast(`Deleted “${node.title}”`, {
        label: 'Undo',
        run: () => {
          void restoreNodes(removed);
        },
      });
    },
    [showToast],
  );
}
