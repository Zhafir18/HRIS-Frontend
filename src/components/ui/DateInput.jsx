import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Calendar from "./Calendar";
import PickerField from "./PickerField";
import { DATE_TEXT } from "./pickerText";

const EARLIEST = "1900-01-01";
const LATEST = "2100-12-31";

// On a phone the calendar takes the place of the keyboard.
const isTouch = window.matchMedia("(pointer: coarse)").matches;

/**
 * Date field with a calendar. rangeStart or rangeEnd is the other date of a period:
 * the days in between are then marked.
 */
export default function DateInput({
  value = "",
  min = EARLIEST,
  max = LATEST,
  required,
  rangeStart,
  rangeEnd,
  ...props
}) {
  const [isOpen, setIsOpen] = useState(false);
  const calendarRef = useRef(null);
  const calendarId = useId();

  const enterCalendar = () => {
    flushSync(() => setIsOpen(true));
    calendarRef.current.querySelector("[data-autofocus]").focus();
  };

  const handleKey = (e) => {
    if (e.key !== "ArrowDown") return;
    e.preventDefault();
    enterCalendar();
  };

  return (
    <PickerField
      kind={DATE_TEXT}
      icon="calendar"
      value={value}
      min={min}
      max={max}
      required={required}
      inputMode={isTouch ? "none" : undefined}
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      onKeyDown={handleKey}
      buttonProps={{
        onClick: () => (isOpen ? setIsOpen(false) : enterCalendar()),
        "aria-label": "Open calendar",
        "aria-haspopup": "dialog",
        "aria-expanded": isOpen,
        "aria-controls": isOpen ? calendarId : undefined,
      }}
      popoverProps={{ id: calendarId, role: "dialog", "aria-label": "Calendar", className: "w-[306px] p-3" }}
      panel={Calendar}
      panelProps={{
        ref: calendarRef,
        value,
        min,
        max,
        start: rangeStart ?? value,
        end: rangeEnd ?? value,
        canClear: !required && Boolean(value),
      }}
      {...props}
    />
  );
}
