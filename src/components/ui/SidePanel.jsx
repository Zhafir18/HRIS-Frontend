import { useId, useRef } from "react";
import useDialogFocus from "./useDialogFocus";

/**
 * SidePanel — dialog that slides in from the right, over the page.
 * Focus moves in on open, stays inside, and goes back to the opener on close.
 * Forms go in with FormPanel. Another `bodyKey` starts the content at the top.
 * `returnFocusSelector` finds the opener again if it was re-created meanwhile.
 */
export default function SidePanel({
  onClose,
  title,
  description,
  isWide = false,
  bodyKey,
  returnFocusSelector,
  children,
}) {
  const titleId = useId();
  const panelRef = useRef(null);

  useDialogFocus(panelRef, onClose, returnFocusSelector);

  return (
    // Above the chat button (z-60), which would cover the bottom of the panel.
    <div className="fixed inset-0 z-[70] !mt-0">
      <div className="absolute inset-0 animate-fade-in bg-scrim/40 motion-reduce:animate-none" onClick={onClose} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`absolute inset-y-0 right-0 flex w-full animate-slide-in-right flex-col bg-surface shadow-pop focus-visible:ring-0 focus-visible:ring-offset-0 motion-reduce:animate-none sm:border-l sm:border-ink-200 ${
          isWide ? "md:w-[760px]" : "sm:w-[480px]"
        }`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-ink-200 px-5 py-4">
          <div className="min-w-0 break-words">
            <h2 id={titleId} className="text-base font-semibold leading-snug text-ink-900">{title}</h2>
            {description && <p className="mt-0.5 text-sm text-ink-500">{description}</p>}
          </div>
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
        <div key={bodyKey} className="flex-1 overflow-y-auto overscroll-contain px-5 py-5">{children}</div>
      </div>
    </div>
  );
}
