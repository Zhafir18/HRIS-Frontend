/**
 * Text for an empty list. children is for a list without any rows at all, initial for
 * nothing under the filter that the page opens with.
 */
export default function NoResults({ filters, initial, children }) {
  if (!filters.isUsed) return children;
  if (!filters.isChanged) return initial;
  return (
    <>
      No results for these filters.{" "}
      <button type="button" onClick={filters.reset} className="font-medium text-brand-600 hover:underline">
        Reset filters
      </button>
    </>
  );
}
