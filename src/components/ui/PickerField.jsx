import { useId, useLayoutEffect, useRef } from "react";
import { fieldClass } from "./fieldClass";
import Popover from "./Popover";
import usePickerText from "./usePickerText";

const ICONS = {
  calendar: "M8 3v3m8-3v3M4 9.5h16M6 5h12a2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2z",
  clock: "M12 7v5l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z",
};

/**
 * Text field with a button and a popover: the shared part of DateInput and TimeInput.
 * panel is the content of the popover and calls onChoose(value).
 * className is for the size of the whole field.
 */
export default function PickerField({
  kind,
  icon,
  value,
  onChange,
  min,
  max,
  disabled,
  className = "",
  isOpen,
  setIsOpen,
  onKeyDown,
  buttonProps,
  popoverProps,
  panel,
  panelProps,
  "aria-describedby": describedBy,
  ...props
}) {
  const Panel = panel;
  const problemId = useId();
  const anchorRef = useRef(null);
  const inputRef = useRef(null);
  const { text, problem, isTyping, type, finish, choose } = usePickerText({ kind, value, onChange, min, max });
  const shownProblem = !isTyping && !disabled && problem;

  // Blocks the form around it, like min and max of a native input.
  useLayoutEffect(() => {
    inputRef.current.setCustomValidity(problem);
  }, [problem]);

  const close = () => {
    setIsOpen(false);
    inputRef.current.focus();
  };

  const handleKey = (e) => {
    onKeyDown(e, choose);
    if (e.defaultPrevented) return;
    if (e.key === "Tab") setIsOpen(false);
    if (e.key === "Enter") {
      finish();
      if (isOpen) e.preventDefault(); // this Enter is for the popover, not for the form
      setIsOpen(false);
    }
  };

  return (
    <div className={className}>
      <div ref={anchorRef} className="relative h-full">
        {/* Below 16px, iOS zooms in on the field. */}
        <input
          ref={inputRef}
          type="text"
          autoComplete="off"
          placeholder={kind.placeholder}
          value={text}
          disabled={disabled}
          onChange={(e) => type(e.target.value)}
          onBlur={finish}
          onClick={() => setIsOpen(true)}
          onKeyDown={handleKey}
          aria-invalid={shownProblem ? true : undefined}
          aria-describedby={[describedBy, shownProblem && problemId].filter(Boolean).join(" ") || undefined}
          className={`${fieldClass} h-full pr-9 tabular-nums disabled:bg-ink-50 disabled:text-ink-500 [@media(pointer:coarse)]:text-[16px] [@media(pointer:coarse)]:placeholder:text-sm ${
            shownProblem ? "!border-rose-300" : ""
          }`}
          {...props}
        />
        <button
          type="button"
          disabled={disabled}
          className={`absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 transition-colors hover:bg-ink-100 hover:text-ink-700 disabled:pointer-events-none disabled:opacity-50 ${
            isOpen ? "text-brand-600" : "text-ink-400"
          }`}
          {...buttonProps}
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d={ICONS[icon]} />
          </svg>
        </button>
        {isOpen && (
          <Popover anchorRef={anchorRef} onEscape={close} onDismiss={() => setIsOpen(false)} {...popoverProps}>
            <Panel
              {...panelProps}
              onChoose={(next) => {
                choose(next);
                close();
              }}
            />
          </Popover>
        )}
      </div>
      {shownProblem && (
        <p id={problemId} role="alert" className="mt-1 text-xs text-rose-600">
          {problem}
        </p>
      )}
    </div>
  );
}
