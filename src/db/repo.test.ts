import { beforeEach, describe, expect, it } from 'vitest';
import { db } from './db';
import {
  createChild,
  deleteSubtree,
  listChildren,
  moveAmong,
  renameNode,
  restoreNodes,
} from './repo';

describe('library repo', () => {
  beforeEach(async () => {
    await db.nodes.clear();
  });

  it('keeps children in creation order and survives a reorder', async () => {
    await createChild({ parentId: null, kind: 'section', title: 'A' });
    await createChild({ parentId: null, kind: 'section', title: 'B' });
    const third = await createChild({ parentId: null, kind: 'section', title: 'C' });

    expect((await listChildren(null)).map((node) => node.title)).toEqual(['A', 'B', 'C']);

    await moveAmong(await listChildren(null), third.id, 0);

    expect((await listChildren(null)).map((node) => node.title)).toEqual(['C', 'A', 'B']);
  });

  it('deletes a whole subtree in one go and restores it intact', async () => {
    const section = await createChild({ parentId: null, kind: 'section', title: 'Support' });
    const subsection = await createChild({
      parentId: section.id,
      kind: 'subsection',
      title: 'Refunds',
    });
    await createChild({
      parentId: subsection.id,
      kind: 'entry',
      title: 'Approved',
      body: 'Your refund is on the way.',
    });

    const removed = await deleteSubtree(section.id);
    expect(removed).toHaveLength(3);
    expect(await listChildren(null)).toHaveLength(0);

    await restoreNodes(removed);
    expect(await listChildren(null)).toHaveLength(1);
    expect(await listChildren(subsection.id)).toHaveLength(1);
  });

  it('refuses to store a blank name', async () => {
    const node = await createChild({ parentId: null, kind: 'section' });
    await renameNode(node.id, '   ');
    expect((await db.nodes.get(node.id))?.title).toBe('Untitled');
  });
});
