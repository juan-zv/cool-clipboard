import { ArrowLeft, Moon, Pencil, Settings, Sun } from 'lucide-react';
import { useUi } from '../ui/UiContext';
import { useGoBack } from '../hooks/useGoBack';

interface TopBarProps {
  /** Parent route, or null on the first level where there is nowhere to go back to. */
  backTo: string | null;
  onOpenSettings: () => void;
}

export function TopBar({ backTo, onOpenSettings }: TopBarProps) {
  const { editMode, toggleEditMode, theme, toggleTheme } = useUi();
  const goBack = useGoBack(backTo ?? '/');

  return (
    <header className="topbar">
      <div className="topbar__side">
        {backTo !== null && (
          <button
            type="button"
            className="icon-btn"
            onClick={goBack}
            aria-label="Go back"
            title="Back (Esc)"
          >
            <ArrowLeft size={20} strokeWidth={1.8} />
          </button>
        )}
        <span className="wordmark" aria-hidden={backTo !== null}>
          <span className="wordmark__dot" />
          cool clipboard
        </span>
      </div>

      <div className="topbar__side topbar__side--end">
        {editMode && <span className="editing-flag">Editing</span>}
        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
        >
          {theme === 'dark' ? (
            <Sun size={18} strokeWidth={1.8} />
          ) : (
            <Moon size={18} strokeWidth={1.8} />
          )}
        </button>
        <button
          type="button"
          className={`icon-btn ${editMode ? 'icon-btn--active' : ''}`}
          onClick={toggleEditMode}
          aria-pressed={editMode}
          aria-label={editMode ? 'Leave edit mode' : 'Enter edit mode'}
          title={editMode ? 'Done editing (Esc)' : 'Edit names, colours and order'}
        >
          <Pencil size={18} strokeWidth={1.8} />
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={onOpenSettings}
          aria-label="Settings and backups"
          title="Settings"
        >
          <Settings size={18} strokeWidth={1.8} />
        </button>
      </div>
    </header>
  );
}
