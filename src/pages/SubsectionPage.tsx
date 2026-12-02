import { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useParams } from 'react-router-dom';
import type { ClipNode } from '../db/db';
import { createChild, getNode, listChildren } from '../db/repo';
import { copyText } from '../lib/clipboard';
import { AddButton } from '../components/AddButton';
import { EntryCard } from '../components/EntryCard';
import { EntryDialog } from '../components/EntryDialog';
import { TopBar } from '../components/TopBar';
import { useArrowNav } from '../hooks/useArrowNav';
import { useDeleteNode } from '../hooks/useDeleteNode';
import { useReorder } from '../hooks/useReorder';
import { useUi } from '../ui/UiContext';

export function SubsectionPage() {
  const { sectionId = '', subId = '' } = useParams();
  const subsection = useLiveQuery(
    async () => (subId ? ((await getNode(subId)) ?? null) : null),
    [subId],
    'loading' as const,
  );
  const entries = useLiveQuery(() => listChildren(subId), [subId], [] as ClipNode[]);

  const [editing, setEditing] = useState<ClipNode | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const flash = useRef<number | null>(null);

  const dragProps = useReorder(entries);
  const remove = useDeleteNode();
  const nav = useArrowNav<HTMLDivElement>();
  const { showToast, setSettingsOpen } = useUi();

  useEffect(
    () => () => {
      if (flash.current !== null) window.clearTimeout(flash.current);
    },
    [],
  );

  const copy = async (node: ClipNode) => {
    if (!node.body.trim()) {
      showToast('That response has no text yet');
      setEditing(node);
      return;
    }

    const ok = await copyText(node.body);
    if (!ok) {
      showToast('The browser blocked the clipboard. Click inside the page, then try again.');
      return;
    }

    showToast(`Copied “${node.title}”`);
    setCopiedId(node.id);
    if (flash.current !== null) window.clearTimeout(flash.current);
    flash.current = window.setTimeout(() => setCopiedId(null), 1400);
  };

  const create = async () => {
    const node = await createChild({ parentId: subId, kind: 'entry' });
    setEditing(node);
  };

  const deleteById = (id: string) => {
    const node = entries.find((entry) => entry.id === id);
    if (node) void remove(node);
  };

  return (
    <>
      <TopBar backTo={`/s/${sectionId}`} onOpenSettings={() => setSettingsOpen(true)} />

      <main className="stage">
        {subsection === 'loading' ? null : subsection === null ? (
          <div className="missing">
            <h1>This subsection is gone</h1>
            <p className="hint">It was deleted, or the link points at something that never existed.</p>
            <Link className="btn btn--primary" to="/">
              Back to sections
            </Link>
          </div>
        ) : (
          <>
            <div className="level-head">
              <h1>{subsection.title}</h1>
              <p className="hint">
                {entries.length === 0
                  ? 'Nothing filed here yet. Add a response and it is one click from the clipboard.'
                  : 'Click a card to copy its text. In edit mode, click to change it.'}
              </p>
            </div>

            <div className="grid grid--entries" ref={nav.ref} onKeyDown={nav.onKeyDown}>
              {entries.map((node) => (
                <EntryCard
                  key={node.id}
                  node={node}
                  copied={copiedId === node.id}
                  onCopy={() => void copy(node)}
                  onEdit={() => setEditing(node)}
                  onDelete={() => void remove(node)}
                  {...dragProps(node)}
                />
              ))}

              <AddButton
                variant="card"
                label="Add a response"
                onCreate={() => void create()}
                onDropDelete={deleteById}
              />
            </div>
          </>
        )}

        <EntryDialog node={editing} onClose={() => setEditing(null)} />
      </main>
    </>
  );
}
