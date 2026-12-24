import { useEffect, useId, useRef, useState } from "react";
import FilterSearch from "./FilterSearch";
import { filterClass } from "./filterClass";

const countText = ({ total }, [one, many]) => `${total} ${total === 1 ? one : many}`;

/**
 * Row with the filters of a list. filters comes from useFilters, list has at least
 * { total }, unit is the word for one and for more results. searchLabel adds a search
 * box; on a phone the other filters (children) are then behind a button.
 * leading stays in view, for a choice the page cannot do without. trailing comes last.
 */
export default function FilterBar({ filters, list, unit, searchLabel, leading, trailing, children }) {
  const panelId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const { values, set, reset, resets, isChanged, hiddenCount } = filters;
  const groupRef = useRef(null);

  // The button that was pressed to reset is gone, and the focus with it.
  useEffect(() => {
    if (resets > 0 && !isChanged && document.activeElement === document.body) {
      groupRef.current.focus({ preventScroll: true });
    }
  }, [resets, isChanged]);

  const isFoldable = Boolean(searchLabel && children);

  return (
    <div
      ref={groupRef}
      role="group"
      aria-label="Filters"
      tabIndex={-1}
      className="rounded-lg flex flex-wrap items-center gap-2"
    >
      {leading}
      {searchLabel && (
        <FilterSearch
          key={resets}
          value={values.search}
          onChange={(search) => set({ search })}
          placeholder={searchLabel}
          className="min-w-[9rem] flex-1 sm:w-60 sm:flex-none"
        />
      )}
      {isFoldable && (
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => setIsOpen(!isOpen)}
          className={`sm:hidden ${filterClass(hiddenCount > 0)}`}
        >
          {hiddenCount > 0 ? `Filters (${hiddenCount})` : "Filters"}
        </button>
      )}
      <div
        id={panelId}
        className={isFoldable ? `${isOpen ? "grid" : "hidden"} w-full gap-2 sm:contents` : "contents"}
      >
        {children}
      </div>
      {isChanged && (
        <button
          type="button"
          onClick={reset}
          className="px-1 text-sm font-medium text-ink-500 underline-offset-2 transition-colors hover:text-ink-800 hover:underline"
        >
          Reset filters
        </button>
      )}
      <div className="ml-auto flex items-center gap-3">
        <p role="status" className="text-sm tabular-nums text-ink-500">
          {!list.isLoading && !list.error && countText(list, unit)}
        </p>
        {trailing}
      </div>
    </div>
  );
}
