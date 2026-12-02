import { db, type ClipNode, type NodeKind } from './db';
import { DEFAULT_PALETTE_KEY, paletteKeyFromLegacy, type PaletteKey } from '../lib/palette';

const GAP = 1024;

const stamp = () => Date.now();
const uid = () => crypto.randomUUID();

export const childKind = (kind: NodeKind): NodeKind | null =>
  kind === 'section' ? 'subsection' : kind === 'subsection' ? 'entry' : null;

export const defaultTitle = (kind: NodeKind): string =>
  kind === 'section' ? 'New section' : kind === 'subsection' ? 'New subsection' : 'New response';

/**
 * Sections are the only roots, so a kind lookup is exact and avoids the
 * "where('parentId').equals(null)" problem — null is not a valid IndexedDB key.
 */
export async function listChildren(parentId: string | null): Promise<ClipNode[]> {
  const rows =
    parentId === null
      ? await db.nodes.where('kind').equals('section').toArray()
      : await db.nodes.where('parentId').equals(parentId).toArray();

  return rows.sort((a, b) => a.order - b.order);
}

export const getNode = (id: string): Promise<ClipNode | undefined> => db.nodes.get(id);

export async function createChild(input: {
  parentId: string | null;
  kind: NodeKind;
  title?: string;
  body?: string;
}): Promise<ClipNode> {
  const siblings = await listChildren(input.parentId);
  const last = siblings[siblings.length - 1];
  const parent = input.parentId ? await getNode(input.parentId) : undefined;

  const node: ClipNode = {
    id: uid(),
    parentId: input.parentId,
    kind: input.kind,
    title: input.title ?? defaultTitle(input.kind),
    body: input.body ?? '',
    color: parent?.color ?? DEFAULT_PALETTE_KEY,
    order: (last?.order ?? 0) + GAP,
    createdAt: stamp(),
    updatedAt: stamp(),
  };

  await db.nodes.add(node);
  return node;
}

export function renameNode(id: string, title: string): Promise<number> {
  const clean = title.trim() || 'Untitled';
  return db.nodes.update(id, { title: clean, updatedAt: stamp() });
}

export function setNodeColor(id: string, color: PaletteKey): Promise<number> {
  return db.nodes.update(id, { color, updatedAt: stamp() });
}

export function saveEntry(id: string, title: string, body: string): Promise<number> {
  return db.nodes.update(id, {
    title: title.trim() || 'Untitled',
    body,
    updatedAt: stamp(),
  });
}

/** Rewrites every sibling's order so the list stays evenly spaced. */
export async function moveAmong(siblings: ClipNode[], id: string, toIndex: number): Promise<void> {
  const from = siblings.findIndex((node) => node.id === id);
  if (from < 0) return;

  const ordered = [...siblings];
  const [moved] = ordered.splice(from, 1);
  if (!moved) return;

  ordered.splice(Math.max(0, Math.min(toIndex, ordered.length)), 0, moved);

  await db.nodes.bulkPut(
    ordered.map((node, index) => ({ ...node, order: (index + 1) * GAP, updatedAt: stamp() })),
  );
}

export async function collectSubtree(id: string): Promise<ClipNode[]> {
  const all = await db.nodes.toArray();
  const root = all.find((node) => node.id === id);
  if (!root) return [];

  const childrenOf = new Map<string, ClipNode[]>();
  for (const node of all) {
    if (!node.parentId) continue;
    const bucket = childrenOf.get(node.parentId) ?? [];
    bucket.push(node);
    childrenOf.set(node.parentId, bucket);
  }

  const collected: ClipNode[] = [];
  const stack: ClipNode[] = [root];
  while (stack.length > 0) {
    const node = stack.pop()!;
    collected.push(node);
    stack.push(...(childrenOf.get(node.id) ?? []));
  }
  return collected;
}

/** Returns everything it removed so the caller can offer undo. */
export async function deleteSubtree(id: string): Promise<ClipNode[]> {
  const removed = await collectSubtree(id);
  await db.nodes.bulkDelete(removed.map((node) => node.id));
  return removed;
}

export function restoreNodes(nodes: ClipNode[]): Promise<string> {
  return db.nodes.bulkPut(nodes);
}

export async function exportData(): Promise<string> {
  const nodes = await db.nodes.toArray();
  return JSON.stringify(
    { app: 'cool-clipboard', version: 1, exportedAt: new Date().toISOString(), nodes },
    null,
    2,
  );
}

const isNodeKind = (value: unknown): value is NodeKind =>
  value === 'section' || value === 'subsection' || value === 'entry';

function toNode(raw: unknown): ClipNode | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const candidate = raw as Record<string, unknown>;
  if (typeof candidate.id !== 'string' || !isNodeKind(candidate.kind)) return null;

  return {
    id: candidate.id,
    parentId: typeof candidate.parentId === 'string' ? candidate.parentId : null,
    kind: candidate.kind,
    title: typeof candidate.title === 'string' ? candidate.title : 'Untitled',
    body: typeof candidate.body === 'string' ? candidate.body : '',
    color: paletteKeyFromLegacy(candidate.color),
    order: typeof candidate.order === 'number' ? candidate.order : 0,
    createdAt: typeof candidate.createdAt === 'number' ? candidate.createdAt : stamp(),
    updatedAt: typeof candidate.updatedAt === 'number' ? candidate.updatedAt : stamp(),
  };
}

/** Replaces the whole library. Returns how many nodes were imported. */
export async function importData(text: string): Promise<number> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('That file is not valid JSON.');
  }

  if (typeof parsed !== 'object' || parsed === null || !Array.isArray((parsed as { nodes?: unknown }).nodes)) {
    throw new Error('That file is not a Cool Clipboard export.');
  }

  const nodes = ((parsed as { nodes: unknown[] }).nodes.map(toNode).filter(Boolean)) as ClipNode[];
  if (nodes.length === 0) throw new Error('That export contains no items.');

  await db.transaction('rw', db.nodes, async () => {
    await db.nodes.clear();
    await db.nodes.bulkPut(nodes);
  });

  return nodes.length;
}

export const wipeAll = (): Promise<void> => db.nodes.clear();

/** Ephemeral mode: the library is emptied at boot and again when the tab closes. */
export const purgeLibrary = (): Promise<void> => db.nodes.clear();

/**
 * Best effort at unload: close the connection first, otherwise the open handle
 * blocks deleteDatabase. Boot-time purge covers anything this misses.
 */
export function purgeOnUnload(): void {
  try {
    db.close();
  } catch {
    // Already closed.
  }
  try {
    indexedDB.deleteDatabase('cool-clipboard');
  } catch {
    // Nothing else we can do while the page is going away.
  }
}
