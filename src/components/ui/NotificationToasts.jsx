import { useEffect } from "react";
import useNotificationStore from "../../store/NotificationStore";

const VISIBLE_MS = 4000;

function Toast({ toast, onDismiss }) {
  const { id, title, message, isSuccess } = toast;

  useEffect(() => {
    const timer = setTimeout(() => onDismiss(id), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [id, onDismiss]);

  return (
    <div className="pointer-events-auto flex animate-slide-down items-start gap-3 rounded-xl border border-ink-200 bg-surface px-4 py-3 shadow-pop">
      {isSuccess && (
        <svg aria-hidden="true" className="h-5 w-5 shrink-0 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.5l2 2 4-4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )}
      <div className="min-w-0 flex-1">
        <p className="break-words text-sm font-semibold text-ink-900">{title}</p>
        {message && <p className="mt-0.5 line-clamp-3 break-words text-xs text-ink-500">{message}</p>}
      </div>
      <button
        type="button"
        // Pressing the mouse here must not take the focus out of an open dialog.
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => onDismiss(id)}
        aria-label="Dismiss notification"
        className="-mr-1.5 -mt-0.5 shrink-0 rounded-md p-1.5 text-ink-400 transition-colors hover:bg-ink-100 hover:text-ink-700"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

/**
 * New notifications and what the user just did, top right. Not SweetAlert: that library shows one popup at
 * a time, so a toast would close the dialog someone is answering.
 */
export default function NotificationToasts() {
  const toasts = useNotificationStore((state) => state.toasts);
  const dismissToast = useNotificationStore((state) => state.dismissToast);

  return (
    // Always on the page, so screen readers notice what is added to it. Above
    // SweetAlert (z-1060), whose backdrop would cover it.
    <div
      role="status"
      aria-atomic="false"
      className="pointer-events-none fixed inset-x-4 top-20 z-[1070] space-y-2 sm:left-auto sm:right-6 sm:w-80"
    >
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onDismiss={dismissToast} />
      ))}
    </div>
  );
}
