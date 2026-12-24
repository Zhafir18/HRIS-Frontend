import { useEffect, useLayoutEffect } from "react";
import Swal from "sweetalert2";

const FOCUSABLE =
  'a[href], button:not(:disabled), input:not(:disabled):not([type="file"]), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

const focusOpener = (opener, selector) => {
  const isKnown = opener && opener !== document.body && opener.isConnected;
  (isKnown || !selector ? opener : document.querySelector(selector))?.focus();
};

/** Runs the callback once no SweetAlert is open, and at once if there is none. */
const afterAlert = (callback) => {
  if (!Swal.isVisible()) {
    callback();
    return;
  }
  const observer = new MutationObserver(() => {
    if (document.querySelector(".swal2-container")) return;
    observer.disconnect();
    // An alert gives focus back itself shortly after it closes; only step in if that led nowhere.
    setTimeout(() => {
      if (document.activeElement === document.body) callback();
    }, 150);
  });
  observer.observe(document.body, { childList: true });
};

/**
 * Keyboard behaviour of a dialog that is mounted only while it is open.
 * Focus moves in (to the field with data-autofocus, if any), stays inside, and
 * goes back to the opener on close. Escape calls onClose. A SweetAlert on top
 * keeps the keyboard for itself. Do not use autoFocus inside: it moves focus
 * before the opener is known.
 */
export default function useDialogFocus(ref, onClose, returnFocusSelector) {
  // Layout effect: focus is back before anything that opens next claims it.
  useLayoutEffect(() => {
    const opener = document.activeElement;
    document.body.style.overflow = "hidden";
    (ref.current.querySelector("[data-autofocus]") ?? ref.current).focus();
    return () => {
      document.body.style.overflow = "";
      afterAlert(() => focusOpener(opener, returnFocusSelector));
    };
  }, [ref, returnFocusSelector]);

  // A focused control that gets disabled or removed drops focus on the body.
  useEffect(() => {
    if (document.activeElement === document.body && !Swal.isVisible()) ref.current.focus();
  });

  useEffect(() => {
    const handleKey = (e) => {
      if (Swal.isVisible() || e.isComposing) return;
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const dialog = ref.current;
      const items = dialog.querySelectorAll(FOCUSABLE);
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const outside = !dialog.contains(active);
      if (e.shiftKey && (outside || active === first || active === dialog)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (outside || active === last)) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [ref, onClose]);
}
