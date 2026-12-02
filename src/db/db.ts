import Dexie, { type Table } from 'dexie';
import { paletteKeyFromLegacy, type PaletteKey } from '../lib/palette';

export type NodeKind = 'section' | 'subsection' | 'entry';

export interface ClipNode {
  id: string;
  parentId: string | null;
  kind: NodeKind;
  /** Label shown on the circle or pill. */
  title: string;
  /** Text copied to the clipboard. Only entries use it. */
  body: string;
  /** Palette key, not a hex value: the theme decides the actual colour. */
  color: PaletteKey;
  order: number;
  createdAt: number;
  updatedAt: number;
}

class CoolClipboardDb extends Dexie {
  nodes!: Table<ClipNode, string>;

  constructor() {
    super('cool-clipboard');

    // Schema changes go here as a new version with an .upgrade() callback —
    // never edit a released version block, users' IndexedDB already ran it.
    this.version(1).stores({
      nodes: 'id, parentId, kind, [parentId+order]',
    });

    // v2: colour moved from a stored hex value to a palette key, so one row can
    // render in both themes without rewriting every node's colour.
    this.version(2)
      .stores({
        nodes: 'id, parentId, kind, [parentId+order]',
      })
      .upgrade((tx) =>
        tx
          .table('nodes')
          .toCollection()
          .modify((node: Record<string, unknown>) => {
            node.color = paletteKeyFromLegacy(node.color);
          }),
      );
  }
}

export const db = new CoolClipboardDb();
