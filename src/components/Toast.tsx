import { useUi } from '../ui/UiContext';

export function Toast() {
  const { toast, dismissToast } = useUi();

  return (
    <div className="toast-layer" aria-live="polite" aria-atomic="true">
      {toast && (
        <div className="toast" key={toast.id}>
          <span className="toast__dot" aria-hidden />
          <span className="toast__text">{toast.text}</span>
          {toast.action && (
            <button
              type="button"
              className="toast__action"
              onClick={() => {
                toast.action?.run();
                dismissToast();
              }}
            >
              {toast.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
