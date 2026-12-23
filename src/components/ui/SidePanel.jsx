import { useEffect, useId, useLayoutEffect, useRef } from "react";
import Swal from "sweetalert2";

const FOCUSABLE =
  'a[href], button:not(:disabled), input:not(:disabled):not([type="file"]), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

// Notification toasts are SweetAlert popups too, but they do not own the keyboard.
const dialogOpen = () => Swal.isVisible() && !Swal.getPopup().classList.contains("swal2-toast");

/**
 * SidePanel — dialog that slides in from the right, over the page.
 * Focus moves in on open, stays inside, and goes back to the opener on close.
 * `returnFocusSelector` finds the opener again if it was re-created meanwhile.
 */
export default function SidePanel({ onClose, title, returnFocusSelector, children }) {
  const titleId = useId();
  const panelRef = useRef(null);

  // Layout effect: focus is back before anything that opens next claims it.
  useLayoutEffect(() => {
    const opener = document.activeElement;
    document.body.style.overflow = "hidden";
    panelRef.current.focus();
    return () => {
      document.body.style.overflow = "";
      const known = opener && opener !== document.body && opener.isConnected;
      const target = known || !returnFocusSelector ? opener : document.querySelector(returnFocusSelector);
      target?.focus();
    };
  }, [returnFocusSelector]);

  // A focused control that gets disabled or removed drops focus on the body.
  useEffect(() => {
    if (document.activeElement === document.body && !dialogOpen()) panelRef.current.focus();
  });

  useEffect(() => {
    const handleKey = (e) => {
      if (dialogOpen() || e.isComposing) return;
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const panel = panelRef.current;
      const items = panel.querySelectorAll(FOCUSABLE);
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const outside = !panel.contains(active);
      if (e.shiftKey && (outside || active === first || active === panel)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (outside || active === last)) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    // Above the chat button (z-60), which would cover the bottom of the panel.
    <div className="fixed inset-0 z-[70]">
      <div className="absolute inset-0 animate-fade-in bg-ink-900/40 motion-reduce:animate-none" onClick={onClose} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="absolute inset-y-0 right-0 flex w-full animate-slide-in-right flex-col bg-white shadow-pop focus-visible:ring-0 focus-visible:ring-offset-0 motion-reduce:animate-none sm:w-[480px] sm:border-l sm:border-ink-200"
      >
        <div className="flex items-start justify-between gap-4 border-b border-ink-200 px-5 py-4">
          <h2 id={titleId} className="min-w-0 break-words text-base font-semibold leading-snug text-ink-900">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-1 shrink-0 rounded-md p-1.5 text-ink-400 transition-colors hover:bg-ink-100 hover:text-ink-700"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5">{children}</div>
      </div>
    </div>
  );
}
