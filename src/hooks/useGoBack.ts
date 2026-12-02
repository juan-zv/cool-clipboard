import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * Prefers real history so the browser back button and the in-app arrow agree;
 * falls back to the computed parent when the tab was opened straight onto a deep link.
 */
export function useGoBack(fallback: string): () => void {
  const navigate = useNavigate();

  return useCallback(() => {
    const index = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (index > 0) {
      navigate(-1);
      return;
    }
    navigate(fallback, { replace: true });
  }, [navigate, fallback]);
}
