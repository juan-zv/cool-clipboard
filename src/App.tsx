import { useEffect, useState } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { SectionPage } from './pages/SectionPage';
import { SubsectionPage } from './pages/SubsectionPage';
import { SettingsDialog } from './components/SettingsDialog';
import { Footer } from './components/Footer';
import { Toast } from './components/Toast';
import { purgeOnUnload } from './db/repo';
import { UiProvider, useUi } from './ui/UiContext';

const parentOf = (pathname: string): string | null => {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length === 0) return null;
  if (parts.length === 1) return '/';
  parts.pop();
  return `/${parts.join('/')}`;
};

function NotFound() {
  return (
    <main className="stage">
      <div className="missing">
        <h1>Nothing at this address</h1>
        <p className="hint">That link does not match anything in this library.</p>
        <Link className="btn btn--primary" to="/">
          Back to sections
        </Link>
      </div>
    </main>
  );
}

function Shell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { editMode, setEditMode, settingsOpen, setSettingsOpen, ephemeral } = useUi();
  const [otherTab, setOtherTab] = useState(false);

  // Two tabs writing the same IndexedDB silently clobber each other, so say so.
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const channel = new BroadcastChannel('cool-clipboard');

    channel.onmessage = (event: MessageEvent<string>) => {
      if (event.data === 'ping') channel.postMessage('pong');
      if (event.data === 'pong') setOtherTab(true);
    };

    const timer = window.setTimeout(() => channel.postMessage('ping'), 150);
    return () => {
      window.clearTimeout(timer);
      channel.close();
    };
  }, []);

  useEffect(() => {
    void navigator.storage?.persist?.();
  }, []);

  // Ephemeral mode: try to wipe on close. Boot purges as well, in case the tab
  // is killed without firing these.
  useEffect(() => {
    if (!ephemeral) return undefined;
    const handler = () => purgeOnUnload();
    window.addEventListener('pagehide', handler);
    window.addEventListener('beforeunload', handler);
    return () => {
      window.removeEventListener('pagehide', handler);
      window.removeEventListener('beforeunload', handler);
    };
  }, [ephemeral]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (document.querySelector('dialog[open]')) return;
      if (settingsOpen) {
        setSettingsOpen(false);
        return;
      }
      if (editMode) {
        setEditMode(false);
        return;
      }

      const parent = parentOf(location.pathname);
      if (!parent) return;

      const index = (window.history.state as { idx?: number } | null)?.idx ?? 0;
      if (index > 0) navigate(-1);
      else navigate(parent, { replace: true });
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editMode, settingsOpen, location.pathname, navigate, setEditMode, setSettingsOpen]);

  return (
    <div className="app">
      {ephemeral && (
        <p className="banner banner--ephemeral" role="status">
          Ephemeral session — everything here is erased when you close this tab.
        </p>
      )}

      {otherTab && (
        <p className="banner" role="status">
          This library is open in another tab. Changes made there will not appear here until you
          reload.
        </p>
      )}

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/s/:sectionId" element={<SectionPage />} />
        <Route path="/s/:sectionId/:subId" element={<SubsectionPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>

      <Footer />
      <Toast />
      <SettingsDialog />
    </div>
  );
}

export default function App() {
  return (
    <UiProvider>
      <BrowserRouter>
        <Shell />
      </BrowserRouter>
    </UiProvider>
  );
}
