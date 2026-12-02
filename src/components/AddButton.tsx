import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useUi } from '../ui/UiContext';

interface AddButtonProps {
  variant: 'circle' | 'card';
  label: string;
  onCreate: () => void;
  onDropDelete: (id: string) => void;
}

/**
 * One slot, two meanings: the add control in normal mode becomes the delete
 * target in edit mode, so nothing extra appears in the resting layout.
 */
export function AddButton({ variant, label, onCreate, onDropDelete }: AddButtonProps) {
  const { editMode, showToast } = useUi();
  const [hot, setHot] = useState(false);

  if (!editMode) {
    return (
      <button
        type="button"
        data-nav-item
        className={`shape add add--${variant}`}
        onClick={onCreate}
        aria-label={label}
        title={label}
      >
        <Plus size={variant === 'card' ? 22 : 30} strokeWidth={2} />
        {variant === 'card' && <span className="add__text">{label}</span>}
      </button>
    );
  }

  return (
    <button
      type="button"
      className={`shape add add--${variant} add--trash ${hot ? 'is-hot' : ''}`}
      onClick={() =>
        showToast('Drag an item onto the bin, or focus it and press Delete, to remove it.')
      }
      onDragOver={(event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        setHot(true);
      }}
      onDragLeave={() => setHot(false)}
      onDrop={(event) => {
        event.preventDefault();
        setHot(false);
        const id = event.dataTransfer.getData('text/plain');
        if (id) onDropDelete(id);
      }}
      aria-label="Bin — drag an item here to delete it"
      title="Drop an item here to delete it"
    >
      <Trash2 size={variant === 'card' ? 22 : 28} strokeWidth={1.8} />
      {variant === 'card' && <span className="add__text">Drop here to delete</span>}
    </button>
  );
}
