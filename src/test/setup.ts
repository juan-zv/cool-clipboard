import 'fake-indexeddb/auto';
import '@testing-library/jest-dom/vitest';

// jsdom has no clipboard API; components import it through src/lib/clipboard.ts,
// which falls back to execCommand, so nothing else is needed here.
