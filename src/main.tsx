import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/space-grotesk';
import './styles.css';
import App from './App';
import { purgeLibrary } from './db/repo';
import { applyTheme, readSettings, resolveTheme } from './lib/settings';

async function boot() {
  const settings = readSettings();
  applyTheme(resolveTheme(settings.theme));

  // Ephemeral sessions start empty: whatever a killed tab left behind is cleared
  // here before anything renders.
  if (settings.ephemeral) await purgeLibrary();

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void boot();
