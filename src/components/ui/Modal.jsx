import { useRef } from "react";
import useDialogFocus from "./useDialogFocus";

function Dialog({ onClose, title, description, children, maxWidth }) {
  const ref = useRef(null);
  useDialogFocus(ref, onClose);

  return (
    // Above the chat button (z-60), which would cover the buttons on a phone.
    <div
      ref={ref}
      tabIndex={-1}
      className="fixed inset-0 z-[70] !mt-0 flex items-center justify-center p-4 focus-visible:ring-0 focus-visible:ring-offset-0"
      role="dialog"
      aria-modal="true"
      aria-label={typeof title === "string" ? title : undefined}
    >
      <div
        className="absolute inset-0 animate-fade-in bg-scrim/40"
        onClick={onClose}
      />

      <div
        className={`relative z-10 w-full ${maxWidth} animate-scale-in overflow-hidden rounded-xl border border-ink-200 bg-surface shadow-pop`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-ink-200 px-5 py-4">
          <div>
            <h3 className="text-sm font-semibold text-ink-900">{title}</h3>
            {description && (
              <p className="mt-0.5 text-xs text-ink-500">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-1 rounded-md p-1.5 text-ink-400 transition-colors hover:bg-ink-100 hover:text-ink-700"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="max-h-[75vh] overflow-y-auto px-5 py-5">{children}</div>
      </div>
    </div>
  );
}

const ignore = () => {};

/** Dialog in the middle of the page. While isBusy (saving) it cannot be closed. */
export default function Modal({ isOpen, onClose, isBusy = false, maxWidth = "max-w-md", ...props }) {
  return isOpen ? <Dialog {...props} maxWidth={maxWidth} onClose={isBusy ? ignore : onClose} /> : null;
}
