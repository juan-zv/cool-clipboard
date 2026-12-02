import { useCallback, useRef, type KeyboardEvent } from 'react';

const NAV_KEYS = new Set(['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp']);

/**
 * Arrow keys move focus between the sibling shapes on the current level.
 * Tab still works; this is an accelerator, not a replacement.
 */
export function useArrowNav<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  const onKeyDown = useCallback((event: KeyboardEvent<T>) => {
    if (!NAV_KEYS.has(event.key)) return;

    const container = ref.current;
    if (!container) return;

    const items = Array.from(container.querySelectorAll<HTMLElement>('[data-nav-item]'));
    const current = items.indexOf(document.activeElement as HTMLElement);
    if (current < 0 || items.length < 2) return;

    event.preventDefault();
    const forward = event.key === 'ArrowRight' || event.key === 'ArrowDown';
    const next = items[(current + (forward ? 1 : -1) + items.length) % items.length];
    next?.focus();
  }, []);

  return { ref, onKeyDown };
}
