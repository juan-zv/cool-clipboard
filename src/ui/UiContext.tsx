import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  applyTheme,
  readSettings,
  resolveTheme,
  systemPrefersDark,
  writeSettings,
  type ResolvedTheme,
  type Settings,
  type ThemeChoice,
} from '../lib/settings';

interface ToastAction {
  label: string;
  run: () => void;
}

interface ToastMessage {
  id: number;
  text: string;
  action?: ToastAction;
}

interface UiState {
  editMode: boolean;
  setEditMode: (next: boolean) => void;
  toggleEditMode: () => void;
  toast: ToastMessage | null;
  showToast: (text: string, action?: ToastAction) => void;
  dismissToast: () => void;
  /** id of an item that should open its label for editing as soon as it renders. */
  focusedId: string | null;
  setFocusedId: (id: string | null) => void;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  theme: ResolvedTheme;
  themeChoice: ThemeChoice;
  setThemeChoice: (choice: ThemeChoice) => void;
  toggleTheme: () => void;
  /** Erase the library on close: nothing survives to the next visit. */
  ephemeral: boolean;
  setEphemeral: (next: boolean) => void;
}

const UiContext = createContext<UiState | null>(null);

export function UiProvider({ children }: { children: ReactNode }) {
  const [editMode, setEditMode] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState(readSettings);
  const theme = resolveTheme(settings.theme);
  const toastId = useRef(0);
  const timer = useRef<number | null>(null);

  const dismissToast = useCallback(() => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
    setToast(null);
  }, []);

  const showToast = useCallback((text: string, action?: ToastAction) => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    toastId.current += 1;
    setToast({ id: toastId.current, text, action });
    timer.current = window.setTimeout(
      () => setToast(null),
      action ? 6000 : 2200,
    );
  }, []);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (settings.theme !== 'system') return undefined;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => applyTheme(systemPrefersDark() ? 'dark' : 'light');
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [settings.theme]);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((current) => {
      const next = { ...current, ...patch };
      writeSettings(next);
      return next;
    });
  }, []);

  const setThemeChoice = useCallback(
    (choice: ThemeChoice) => updateSettings({ theme: choice }),
    [updateSettings],
  );

  const toggleTheme = useCallback(
    () => updateSettings({ theme: theme === 'dark' ? 'light' : 'dark' }),
    [theme, updateSettings],
  );

  const setEphemeral = useCallback(
    (next: boolean) => updateSettings({ ephemeral: next }),
    [updateSettings],
  );

  const value = useMemo<UiState>(
    () => ({
      editMode,
      setEditMode,
      toggleEditMode: () => setEditMode((current) => !current),
      toast,
      showToast,
      dismissToast,
      focusedId,
      setFocusedId,
      settingsOpen,
      setSettingsOpen,
      theme,
      themeChoice: settings.theme,
      setThemeChoice,
      toggleTheme,
      ephemeral: settings.ephemeral,
      setEphemeral,
    }),
    [
      editMode,
      toast,
      showToast,
      dismissToast,
      focusedId,
      settingsOpen,
      theme,
      settings.theme,
      settings.ephemeral,
      setThemeChoice,
      toggleTheme,
      setEphemeral,
    ],
  );

  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
}

export function useUi(): UiState {
  const context = useContext(UiContext);
  if (!context) throw new Error('useUi must be used inside UiProvider');
  return context;
}
