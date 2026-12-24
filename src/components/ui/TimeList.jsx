import { useEffect, useRef } from "react";

/** List of times. The focus stays in the field; `active` is the time marked with the arrow keys. */
export default function TimeList({ id, times, value, active, shown, optionId, onChoose }) {
  const ref = useRef(null);

  useEffect(() => {
    const list = ref.current;
    const option = list.children[shown];
    list.scrollTop = option.offsetTop - (list.clientHeight - option.offsetHeight) / 2;
  }, [shown]);

  return (
    <ul
      ref={ref}
      id={id}
      role="listbox"
      aria-label="Times"
      className="relative max-h-60 space-y-0.5 overflow-y-auto overscroll-contain p-1.5 [scrollbar-width:thin]"
    >
      {times.map((time, i) => {
        let color = "text-ink-700 hover:bg-ink-100";
        if (i === active) color = "bg-brand-100 font-semibold text-brand-700";
        if (time === value) color = "bg-brand-600 font-semibold text-white";
        return (
          <li
            key={time}
            id={optionId(i)}
            role="option"
            aria-selected={time === value}
            onClick={() => onChoose(time)}
            className={`cursor-pointer rounded-lg py-2 text-center text-sm tabular-nums transition-colors ${color}`}
          >
            {time}
          </li>
        );
      })}
    </ul>
  );
}
