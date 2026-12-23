export default function Pagination({
  currentPage,
  totalItems,
  itemsPerPage,
  onPageChange,
}) {
  const totalPages = Math.max(1, Math.ceil((totalItems || 0) / itemsPerPage));

  if (totalPages <= 1) return null;

  // Clamp so a shrunken result set never leaves the user on a stale page.
  const page = Math.min(Math.max(currentPage, 1), totalPages);

  const from = (page - 1) * itemsPerPage + 1;
  const to = Math.min(page * itemsPerPage, totalItems);

  // Window of at most 3 pages that always contains the active page.
  const start = Math.max(1, Math.min(page - 1, totalPages - 2));
  const end = Math.min(totalPages, start + 2);

  const pages = [];
  if (start > 1) pages.push(1);
  if (start > 2) pages.push("start-ellipsis");
  for (let p = start; p <= end; p += 1) pages.push(p);
  if (end < totalPages - 1) pages.push("end-ellipsis");
  if (end < totalPages) pages.push(totalPages);

  const navButton =
    "inline-flex h-8 min-w-8 items-center justify-center rounded-md border border-ink-200 bg-surface px-2 text-sm font-medium text-ink-600 transition-colors hover:bg-ink-50 disabled:opacity-40 disabled:hover:bg-surface";

  return (
    <div className="flex flex-col gap-3 border-t border-ink-200 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-ink-500">
        Showing <span className="font-medium text-ink-700">{from}</span>–
        <span className="font-medium text-ink-700">{to}</span> of{" "}
        <span className="font-medium text-ink-700">{totalItems}</span>
      </p>

      <nav className="flex items-center gap-1" aria-label="Pagination">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className={navButton}
          aria-label="Previous page"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {pages.map((item) =>
          typeof item === "number" ? (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-current={page === item ? "page" : undefined}
              className={`${navButton} ${
                page === item
                  ? "border-brand-600 bg-brand-600 text-white hover:bg-brand-600"
                  : ""
              }`}
            >
              {item}
            </button>
          ) : (
            <span
              key={item}
              className="inline-flex h-8 min-w-8 items-center justify-center px-1 text-sm text-ink-400"
              aria-hidden="true"
            >
              …
            </span>
          ),
        )}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className={navButton}
          aria-label="Next page"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </nav>
    </div>
  );
}
