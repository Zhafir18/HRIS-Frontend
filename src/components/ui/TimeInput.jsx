import { useId, useState } from "react";
import PickerField from "./PickerField";
import { TIME_TEXT } from "./pickerText";
import TimeList from "./TimeList";

const TIMES = Array.from(
  { length: 48 },
  (_, i) => `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`,
);
const START_OF_DAY = "08:00";

/** Where the list starts: the first time that is not before the value. */
const indexNear = (value) => {
  const index = TIMES.findIndex((time) => time >= (value || START_OF_DAY));
  return index < 0 ? TIMES.length - 1 : index;
};

/** Time field in 24 hours, with a list in steps of 30 minutes. Any minute can be typed. */
export default function TimeInput({ value = "", ...props }) {
  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState(null); // index of the time marked with the arrow keys
  const listId = useId();
  const optionId = (index) => `${listId}-${index}`;

  const setOpen = (next) => {
    setIsOpen(next);
    setActive(null);
  };

  const handleKey = (e, choose) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setIsOpen(true);
      setActive(active === null ? indexNear(value) : Math.min(Math.max(active + step, 0), TIMES.length - 1));
    } else if (e.key === "Enter" && active !== null) {
      e.preventDefault();
      choose(TIMES[active]);
      setOpen(false);
    } else {
      setActive(null);
    }
  };

  return (
    <PickerField
      kind={TIME_TEXT}
      icon="clock"
      value={value}
      inputMode="numeric"
      role="combobox"
      aria-expanded={isOpen}
      aria-controls={isOpen ? listId : undefined}
      aria-activedescendant={active === null ? undefined : optionId(active)}
      isOpen={isOpen}
      setIsOpen={setOpen}
      onKeyDown={handleKey}
      buttonProps={{
        onClick: () => setOpen(!isOpen),
        onMouseDown: (e) => e.preventDefault(),
        tabIndex: -1, // the arrow keys open the list
        "aria-label": "Show times",
      }}
      popoverProps={{ className: "w-28 overflow-hidden" }}
      panel={TimeList}
      panelProps={{ id: listId, times: TIMES, value, active, shown: active ?? indexNear(value), optionId }}
      {...props}
    />
  );
}
