import { useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Popover from "../ui/Popover";
import FilterButton from "./FilterButton";

const SEARCH_FROM = 9; // options

/**
 * Dropdown for a filter. options: [{ value, label }]. allLabel adds the choice "" for
 * everything; leave it out if there must be a value. Long lists get a search box.
 */
export default function FilterSelect({ label, allLabel, options, value, onChange }) {
  const id = useId();
  const anchorRef = useRef(null);
  const searchRef = useRef(null);
  const listRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0); // the option marked with the arrow keys

  const all = allLabel ? [{ value: "", label: allLabel }, ...options] : options;
  const hasSearch = options.length >= SEARCH_FROM;
  const wanted = query.trim().toLowerCase();
  const shown = all.filter((option) => option.label.toLowerCase().includes(wanted));
  const chosen = all.find((option) => option.value === value);

  useEffect(() => {
    const option = isOpen && listRef.current.children[active];
    if (!option) return;
    const list = listRef.current;
    const top = option.offsetTop;
    const bottom = top + option.offsetHeight;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
  }, [isOpen, active]);

  const open = () => {
    flushSync(() => {
      setQuery("");
      setActive(Math.max(0, all.indexOf(chosen)));
      setIsOpen(true);
    });
    // Safari does not focus a button that is clicked.
    (searchRef.current ?? anchorRef.current.querySelector("button")).focus();
  };

  const close = () => {
    setIsOpen(false);
    anchorRef.current.querySelector("button").focus();
  };

  const choose = (option) => {
    close();
    if (option.value !== value) onChange(option.value);
  };

  const jumpTo = (letter) => {
    const starts = (option) => option.label.toLowerCase().startsWith(letter.toLowerCase());
    const next = all.findIndex((option, i) => i > active && starts(option));
    const index = next === -1 ? all.findIndex(starts) : next;
    if (index !== -1) setActive(index);
  };

  const handleKey = (e) => {
    const { key } = e;
    const isLetter = key.length === 1 && key !== " " && !e.ctrlKey && !e.metaKey && !e.altKey;
    const isInSearch = e.target === searchRef.current;

    if (!isOpen) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(key)) {
        e.preventDefault();
        open();
      } else if (isLetter) {
        open(); // with a search box, the letter is typed there
        if (!hasSearch) jumpTo(key);
      }
      return;
    }
    if (e.nativeEvent.isComposing) return;
    if (key === "Tab") {
      // Goes on from the button; the popover would keep the focus inside.
      e.stopPropagation();
      close();
      return;
    }
    if (isLetter && !isInSearch) return jumpTo(key);

    const last = shown.length - 1;
    const target = {
      ArrowDown: Math.min(active + 1, last),
      ArrowUp: Math.max(active - 1, 0),
      ...(!isInSearch && { Home: 0, End: last }),
    }[key];
    if (target !== undefined) {
      e.preventDefault();
      setActive(target);
    } else if (key === "Enter" || (key === " " && !isInSearch)) {
      e.preventDefault();
      if (shown[active]) choose(shown[active]);
    }
  };

  const comboProps = {
    role: "combobox",
    "aria-label": label,
    "aria-haspopup": "listbox",
    "aria-expanded": isOpen,
    "aria-controls": isOpen ? `${id}-list` : undefined,
    "aria-activedescendant": isOpen && shown[active] ? `${id}-${active}` : undefined,
    onKeyDown: handleKey,
  };

  return (
    <div ref={anchorRef} className="relative w-full min-w-0 sm:w-auto">
      <FilterButton
        {...comboProps}
        isUsed={Boolean(allLabel && value)}
        onClick={() => (isOpen ? close() : open())}
        onKeyUp={(e) => e.key === " " && e.preventDefault()} // handled on key down
      >
        {chosen?.label ?? (options.length > 0 ? "Unknown" : "…")}
      </FilterButton>
      {isOpen && (
        <Popover
          anchorRef={anchorRef}
          onEscape={close}
          onDismiss={() => setIsOpen(false)}
          className="w-64 max-w-[calc(100vw-16px)] p-1.5"
        >
          {hasSearch && (
            <input
              {...comboProps}
              ref={searchRef}
              type="text"
              autoComplete="off"
              aria-label={`Search ${label.toLowerCase()}`}
              aria-autocomplete="list"
              placeholder="Search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onMouseDown={(e) => e.stopPropagation()} // the popover blocks the mouse from moving the focus
              className="mb-1.5 h-9 w-full rounded-lg border border-ink-200 bg-surface px-2.5 text-sm text-ink-800 placeholder:text-ink-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 [@media(pointer:coarse)]:text-[16px]"
            />
          )}
          <ul
            ref={listRef}
            id={`${id}-list`}
            role="listbox"
            aria-label={label}
            className="relative max-h-64 space-y-0.5 overflow-y-auto overscroll-contain [scrollbar-width:thin]"
          >
            {shown.map((option, i) => (
              <li
                key={option.value}
                id={`${id}-${i}`}
                role="option"
                aria-selected={option === chosen}
                onClick={() => choose(option)}
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                  i === active ? "bg-ink-100" : "hover:bg-ink-100"
                } ${option === chosen ? "font-semibold text-brand-700" : "text-ink-700"}`}
              >
                <span className="min-w-0 break-words">{option.label}</span>
                {option === chosen && (
                  <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </li>
            ))}
          </ul>
          {shown.length === 0 && (
            <p role="status" className="px-2.5 py-3 text-sm text-ink-500">
              Nothing found.
            </p>
          )}
        </Popover>
      )}
    </div>
  );
}
