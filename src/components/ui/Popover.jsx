import { useEffectEvent, useLayoutEffect, useRef } from "react";

const GAP = 6;
const EDGE = 8;
const TABBABLE = 'button:not(:disabled):not([tabindex="-1"])';
const INTERACTIVE = "a, button, input, select, textarea, label";

const placeAt = (popover, anchor) => {
  const field = anchor.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = popover;
  // The visual viewport is what the on-screen keyboard leaves free.
  const view = window.visualViewport;
  const viewBottom = view ? view.offsetTop + view.height : window.innerHeight;
  const below = field.bottom + GAP;
  const above = field.top - GAP - height;
  const isAbove = below + height > viewBottom - EDGE && (above >= EDGE || field.top > viewBottom - field.bottom);
  const top = Math.max(EDGE, Math.min(isAbove ? above : below, viewBottom - EDGE - height));
  const left = Math.max(EDGE, Math.min(field.left, document.documentElement.clientWidth - EDGE - width));
  popover.style.top = `${top}px`;
  popover.style.left = `${left}px`;
};

/**
 * Panel next to a field, mounted only while it is open. It sits in the top layer, so
 * the scroll area of a dialog does not cut it off, but in the DOM it stays inside the
 * dialog and its focus trap. anchorRef holds the field and the popover.
 */
export default function Popover({ anchorRef, onEscape, onDismiss, className = "", children, ...props }) {
  const ref = useRef(null);
  const escape = useEffectEvent(onEscape);
  const dismiss = useEffectEvent(onDismiss);

  useLayoutEffect(() => {
    const popover = ref.current;
    const anchor = anchorRef.current;
    const place = () => placeAt(popover, anchor);

    // In the capture phase and stopped: a dialog around the field listens for Escape too.
    const handleKey = (e) => {
      if (e.key !== "Escape" || e.isComposing) return;
      e.stopPropagation();
      escape();
    };
    const handleClick = (e) => {
      if (anchor.contains(e.target)) return;
      // A click beside the dialog should close the popover only, not the dialog as well.
      if (!e.target.closest(INTERACTIVE)) e.stopPropagation();
      dismiss();
    };

    popover.showPopover?.();
    place();
    const size = new ResizeObserver(place);
    size.observe(popover);
    const visibility = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) dismiss();
    });
    visibility.observe(anchor);
    window.addEventListener("keydown", handleKey, true);
    window.addEventListener("click", handleClick, true);
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    window.visualViewport?.addEventListener("resize", place);
    return () => {
      size.disconnect();
      visibility.disconnect();
      window.removeEventListener("keydown", handleKey, true);
      window.removeEventListener("click", handleClick, true);
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
      window.visualViewport?.removeEventListener("resize", place);
    };
  }, [anchorRef]);

  const keepTabInside = (e) => {
    if (e.key !== "Tab") return;
    e.stopPropagation();
    const items = [...ref.current.querySelectorAll(TABBABLE)];
    const wanted = e.shiftKey ? Node.DOCUMENT_POSITION_PRECEDING : Node.DOCUMENT_POSITION_FOLLOWING;
    if (items.some((item) => e.target.compareDocumentPosition(item) & wanted)) return;
    e.preventDefault();
    items.at(e.shiftKey ? -1 : 0)?.focus();
  };

  return (
    <div
      ref={ref}
      popover="manual"
      onKeyDown={keepTabInside}
      onMouseDown={(e) => e.preventDefault()} // the mouse leaves the focus where it is
      className={`fixed inset-auto m-0 animate-scale-in rounded-xl border border-ink-200 bg-surface text-ink-800 shadow-pop ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
