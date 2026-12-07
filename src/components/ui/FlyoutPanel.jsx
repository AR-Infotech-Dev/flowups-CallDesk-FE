import SpinnerIllustration from "./SpinnerIllustration";
import LinearProgress from "./LinearProgress";
import { useLoader } from "../../context/LoaderContext";
import { registerOpenFlyout } from "../../context/loaderStore";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

function FlyoutPanel({ isOpen, onClose, title, subtitle, closeButton, children, footer, illustration, panelClassName = "", loading = false }) {

  const { isLoading } = useLoader();
  const showHeaderProgress = isOpen && (isLoading || loading);
  const [isPresent, setIsPresent] = useState(isOpen);
  const lastOpenContent = useRef({ title, subtitle, closeButton, children, footer, loading, illustration });
  const isVisible = isOpen || isPresent;

  useLayoutEffect(() => {
    if (isVisible) return registerOpenFlyout();
  }, [isVisible]);

  useLayoutEffect(() => {
    if (isOpen) {
      lastOpenContent.current = { title, subtitle, closeButton, children, footer, loading, illustration };
    }
  }, [isOpen, title, subtitle, closeButton, children, footer, loading, illustration]);

  useEffect(() => {
    if (isOpen) {
      setIsPresent(true);
      return;
    }
    // Fallback if animationend is suppressed; reopening cancels this timer.
    const timer = window.setTimeout(() => setIsPresent(false), 250);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  if (!isOpen && !isPresent) return null;

  // Keep the previous form visible while parent close handlers reset their data.
  const content = isOpen
    ? { title, subtitle, closeButton, children, footer, loading, illustration }
    : lastOpenContent.current;

  const body = (
    <div className={`tab-pane panel_overflow${content.loading ? " flyout-body-loading" : ""}`} aria-busy={content.loading}>
      {content.loading ? <SpinnerIllustration /> : content.children}
    </div>
  );

  return (
    <>
      <div className={`flyout-overlay ${isOpen ? "open" : "close"}`} onClick={(event) => event.stopPropagation()}>
        <aside
          className={`flyout-panel ${isOpen ? "open" : "close"} ${panelClassName}`}
          onClick={(event) => event.stopPropagation()}
          onAnimationEnd={(event) => {
            if (event.target === event.currentTarget && event.animationName === "slideOutRight" && !isOpen) {
              setIsPresent(false);
            }
          }}
        >
          <div className="overlay_header" aria-busy={showHeaderProgress}>
            <div className="ws_container">
              <h2 className="page_title">{content.title}</h2>
              <div className="flex gap-1 items-center">
                {content.subtitle && <p className="text-xs text-slate-500">{content.subtitle}</p>}
                {content.closeButton}
              </div>
            </div>
            {showHeaderProgress && (
              <div className="flyout-header-progress" role="progressbar" aria-label="Loading flyout data">
                <LinearProgress isLoading />
              </div>
            )}
          </div>
          {content.illustration ? (
            <div className="flyout-illustrated-body">
              <aside className="flyout-illustration-column">{content.illustration}</aside>
              {body}
            </div>
          ) : body}
          <div className="flyout-footer">{content.footer}</div>
        </aside>
      </div>
    </>
  );
}

export default FlyoutPanel;
