import { useLiveQuery } from 'dexie-react-hooks';
import { useNavigate } from 'react-router-dom';
import type { ClipNode } from '../db/db';
import { createChild, listChildren, renameNode, setNodeColor } from '../db/repo';
import { AddButton } from '../components/AddButton';
import { ShapeButton } from '../components/ShapeButton';
import { TopBar } from '../components/TopBar';
import { useArrowNav } from '../hooks/useArrowNav';
import { useDeleteNode } from '../hooks/useDeleteNode';
import { useReorder } from '../hooks/useReorder';
import { useUi } from '../ui/UiContext';

export function HomePage() {
  const sections = useLiveQuery(() => listChildren(null), [], [] as ClipNode[]);
  const navigate = useNavigate();
  const dragProps = useReorder(sections);
  const remove = useDeleteNode();
  const nav = useArrowNav<HTMLDivElement>();
  const { setEditMode, setFocusedId, setSettingsOpen } = useUi();

  const create = async () => {
    const node = await createChild({ parentId: null, kind: 'section' });
    setEditMode(true);
    setFocusedId(node.id);
  };

  const deleteById = (id: string) => {
    const node = sections.find((section) => section.id === id);
    if (node) void remove(node);
  };

  return (
    <>
      <TopBar backTo={null} onOpenSettings={() => setSettingsOpen(true)} />

      <main className="stage">
        <div className="level-head">
          <h1>Sections</h1>
          <p className="hint">Open a circle to see what is inside. Click a response to copy it.</p>
        </div>

        <div className="grid grid--sections" ref={nav.ref} onKeyDown={nav.onKeyDown}>
          {sections.map((node) => (
            <ShapeButton
              key={node.id}
              node={node}
              size="section"
              onOpen={() => navigate(`/s/${node.id}`)}
              onRename={(title) => void renameNode(node.id, title)}
              onColor={(color) => void setNodeColor(node.id, color)}
              onDelete={() => void remove(node)}
              {...dragProps(node)}
            />
          ))}

          <AddButton
            variant="circle"
            label="Add a section"
            onCreate={() => void create()}
            onDropDelete={deleteById}
          />
        </div>

        {sections.length === 0 && (
          <p className="empty">
            Nothing here yet. Start with a section for each part of your day — “Refunds”,
            “Handoffs”, “Follow-ups” — then file responses inside.
          </p>
        )}
      </main>
    </>
  );
}
