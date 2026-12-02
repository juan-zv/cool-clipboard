import { useEffect, useRef, useState } from 'react';
import { exportData, importData, wipeAll } from '../db/repo';
import { useUi } from '../ui/UiContext';
import type { ThemeChoice } from '../lib/settings';

const THEMES: { choice: ThemeChoice; label: string }[] = [
  { choice: 'system', label: 'System' },
  { choice: 'light', label: 'Light' },
  { choice: 'dark', label: 'Dark' },
];

/** Local-only means export *is* the backup story, so it lives one click away. */
export function SettingsDialog() {
  const {
    settingsOpen,
    setSettingsOpen,
    showToast,
    themeChoice,
    setThemeChoice,
    ephemeral,
    setEphemeral,
  } = useUi();
  const dialog = useRef<HTMLDialogElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [confirmWipe, setConfirmWipe] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;

    if (settingsOpen) {
      setConfirmWipe(false);
      if (!element.open) element.showModal();
    } else if (element.open) {
      element.close();
    }
  }, [settingsOpen]);

  const close = () => setSettingsOpen(false);

  const download = async () => {
    const json = await exportData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cool-clipboard-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Export downloaded');
  };

  const upload = async (file: File) => {
    try {
      const count = await importData(await file.text());
      showToast(`Imported ${count} ${count === 1 ? 'item' : 'items'}`);
      close();
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Import failed');
    }
  };

  return (
    <dialog
      ref={dialog}
      className="sheet"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <div className="sheet__inner">
        <h2 className="sheet__title">Settings</h2>

        <section className="sheet__group">
          <h3 className="sheet__heading">Appearance</h3>
          <div className="segmented" role="group" aria-label="Theme">
            {THEMES.map((item) => (
              <button
                key={item.choice}
                type="button"
                className={`segmented__btn ${themeChoice === item.choice ? 'is-active' : ''}`}
                aria-pressed={themeChoice === item.choice}
                onClick={() => setThemeChoice(item.choice)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </section>

        <section className="sheet__group">
          <h3 className="sheet__heading">Privacy</h3>
          <button
            type="button"
            role="switch"
            aria-checked={ephemeral}
            className={`switch ${ephemeral ? 'is-on' : ''}`}
            onClick={() => setEphemeral(!ephemeral)}
          >
            <span className="switch__track" aria-hidden>
              <span className="switch__thumb" />
            </span>
            <span className="switch__copy">
              <span className="switch__label">Erase everything when this window closes</span>
              <span className="switch__hint">
                {ephemeral
                  ? 'On. Nothing you add survives to your next visit — export a copy first if you want one.'
                  : 'Off. Your library is kept in this browser between visits.'}
              </span>
            </span>
          </button>
        </section>

        <section className="sheet__group">
          <h3 className="sheet__heading">Backup</h3>
          <p className="hint">
            Everything lives in this browser and never leaves it. Clearing your browser data
            deletes it — export a copy to be safe.
          </p>
          <div className="sheet__row">
            <button type="button" className="btn" onClick={() => void download()}>
              Export a backup
            </button>
            <button type="button" className="btn" onClick={() => fileInput.current?.click()}>
              Import a backup
            </button>
            <input
              ref={fileInput}
              type="file"
              accept="application/json,.json"
              className="visually-hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void upload(file);
                event.target.value = '';
              }}
            />
          </div>
          <p className="hint">Importing replaces what is here now, so export first if unsure.</p>
        </section>

        <section className="sheet__group">
          <button
            type="button"
            className="btn btn--danger"
            onClick={async () => {
              if (!confirmWipe) {
                setConfirmWipe(true);
                return;
              }
              await wipeAll();
              setConfirmWipe(false);
              close();
              showToast('Library erased');
            }}
          >
            {confirmWipe ? 'Click again to erase everything' : 'Erase everything now'}
          </button>
        </section>

        <div className="sheet__actions">
          <span className="sheet__spacer" />
          <button type="button" className="btn btn--primary" onClick={close}>
            Done
          </button>
        </div>
      </div>
    </dialog>
  );
}
