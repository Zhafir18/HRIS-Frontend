import { StatusBadge } from "../ui/Badge";
import Pagination from "../ui/Pagination";
import { TableWrapper, THead, TH, TBody, TR, TD, EmptyRow } from "../ui/Table";
import { PAGE_SIZE } from "./useRequestList";

const selectClass =
  "h-9 rounded-lg border border-ink-200 bg-surface px-2.5 text-sm text-ink-700 transition-colors hover:border-ink-300 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15";

// Narrower than other tables, so the actions fit next to all these columns.
const cell = "px-3 first:pl-5 last:pr-5";

/**
 * Table of correction or overtime requests with a status filter and pages.
 * list comes from useRequestList, renderActions(row) fills the last column.
 */
export default function RequestList({ kind, list, showEmployee = false, renderActions }) {
  const { items, total, error, isLoading, page, setPage, status, setStatus, reload } = list;

  return (
    <div className="space-y-4">
      <select
        className={selectClass}
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        aria-label="Filter by status"
      >
        <option value="">All statuses</option>
        <option value="PENDING">Pending</option>
        <option value="APPROVED">Approved</option>
        <option value="REJECTED">Rejected</option>
      </select>

      <TableWrapper>
        <THead>
          {showEmployee && <TH className={cell}>Employee</TH>}
          {kind.columns.map((column) => (
            <TH key={column} className={`${cell} whitespace-nowrap`}>
              {column}
            </TH>
          ))}
          <TH className={cell}>Reason</TH>
          <TH className={cell}>Status</TH>
          <TH className={`${cell} text-right`}>Actions</TH>
        </THead>
        <TBody>
          {items.length > 0 ? (
            items.map((row) => (
              <TR key={row.id}>
                {showEmployee && (
                  <TD className={cell}>
                    <div className="max-w-[8rem] break-words font-medium text-ink-900">{row.user?.username}</div>
                    <div className="max-w-[8rem] truncate text-xs text-ink-500" title={row.user?.email}>
                      {row.user?.email}
                    </div>
                  </TD>
                )}
                {kind.details(row).map((text, i) => (
                  <TD key={kind.columns[i]} className={`${cell} min-w-[7rem] tabular-nums`}>
                    {text}
                  </TD>
                ))}
                <TD className={`${cell} min-w-[8.5rem] max-w-xs`}>
                  <span className="line-clamp-2 break-words" title={row.reason}>
                    {row.reason}
                  </span>
                </TD>
                <TD className={`${cell} ${row.review_notes ? "min-w-[8.5rem] max-w-xs" : ""}`}>
                  <StatusBadge status={row.status} />
                  {row.review_notes && (
                    <p className="mt-1 break-words text-xs text-ink-500">Note: {row.review_notes}</p>
                  )}
                </TD>
                <TD className={cell}>
                  <div className="flex justify-end gap-1">{renderActions(row)}</div>
                </TD>
              </TR>
            ))
          ) : (
            <EmptyRow colSpan={kind.columns.length + (showEmployee ? 4 : 3)} loading={isLoading}>
              {error ? (
                <>
                  Could not load the requests: {error}{" "}
                  <button type="button" onClick={reload} className="font-medium text-brand-600 hover:underline">
                    Try again
                  </button>
                </>
              ) : status ? (
                "No requests match this filter."
              ) : (
                kind.emptyText
              )}
            </EmptyRow>
          )}
        </TBody>
      </TableWrapper>

      <Pagination currentPage={page} totalItems={total} itemsPerPage={PAGE_SIZE} onPageChange={setPage} />
    </div>
  );
}
