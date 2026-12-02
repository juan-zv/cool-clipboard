import { useUi } from '../ui/UiContext';

/** Name, version and the promise the whole product rests on. */
export function Footer() {
  const { ephemeral } = useUi();

  return (
    <footer className="footer">
      <div className="footer__inner">
        <p className="footer__meta">
          <span className="footer__name">Juan Zurita</span>
          <span className="footer__sep" aria-hidden>
            ·
          </span>
          <span>v{__APP_VERSION__}</span>
          {ephemeral && (
            <>
              <span className="footer__sep" aria-hidden>
                ·
              </span>
              <span className="footer__ephemeral">Ephemeral</span>
            </>
          )}
        </p>
        <p className="footer__note">
          This site stores no data about you. Everything you add stays in this browser, on this
          device — nothing is uploaded, tracked, or shared. It is a local tool, not a service.
        </p>
      </div>
    </footer>
  );
}
