import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { ClipNode } from '../db/db';
import { createChild, getNode, listChildren, renameNode, setNodeColor } from '../db/repo';
import { AddButton } from '../components/AddButton';
import { ShapeButton } from '../components/ShapeButton';
import { TopBar } from '../components/TopBar';
import { useArrowNav } from '../hooks/useArrowNav';
import { useDeleteNode } from '../hooks/useDeleteNode';
import { useReorder } from '../hooks/useReorder';
import { useUi } from '../ui/UiContext';

export function SectionPage() {
  const { sectionId = '' } = useParams();
  const section = useLiveQuery(
    async () => (sectionId ? ((await getNode(sectionId)) ?? null) : null),
    [sectionId],
    'loading' as const,
  );
  const subsections = useLiveQuery(
    () => listChildren(sectionId),
    [sectionId],
    [] as ClipNode[],
  );

  const navigate = useNavigate();
  const dragProps = useReorder(subsections);
  const remove = useDeleteNode();
  const nav = useArrowNav<HTMLDivElement>();
  const { setEditMode, setFocusedId, setSettingsOpen } = useUi();

  const create = async () => {
    const node = await createChild({ parentId: sectionId, kind: 'subsection' });
    setEditMode(true);
    setFocusedId(node.id);
  };

  const deleteById = (id: string) => {
    const node = subsections.find((child) => child.id === id);
    if (node) void remove(node);
  };

  return (
    <>
      <TopBar backTo="/" onOpenSettings={() => setSettingsOpen(true)} />

      <main className="stage">
        {section === 'loading' ? null : section === null ? (
          <div className="missing">
            <h1>This section is gone</h1>
            <p className="hint">It was deleted, or the link points at something that never existed.</p>
            <Link className="btn btn--primary" to="/">
              Back to sections
            </Link>
          </div>
        ) : (
          <>
            <div className="level-head">
              <h1>{section.title}</h1>
              <p className="hint">
                {subsections.length === 0
                  ? 'No subsections yet. Add one to group related responses.'
                  : 'Open a circle to see the responses inside.'}
              </p>
            </div>

            <div className="grid grid--subsections" ref={nav.ref} onKeyDown={nav.onKeyDown}>
              {subsections.map((node) => (
                <ShapeButton
                  key={node.id}
                  node={node}
                  size="subsection"
                  onOpen={() => navigate(`/s/${sectionId}/${node.id}`)}
                  onRename={(title) => void renameNode(node.id, title)}
                  onColor={(color) => void setNodeColor(node.id, color)}
                  onDelete={() => void remove(node)}
                  {...dragProps(node)}
                />
              ))}

              <AddButton
                variant="circle"
                label="Add a subsection"
                onCreate={() => void create()}
                onDropDelete={deleteById}
              />
            </div>
          </>
        )}
      </main>
    </>
  );
}
