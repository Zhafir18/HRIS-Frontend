import NoResults from "../filters/NoResults";
import { StatusBadge } from "../ui/Badge";
import Pagination from "../ui/Pagination";
import RetryButton from "../ui/RetryButton";
import { TableWrapper, THead, TH, TBody, TR, TD, EmptyRow } from "../ui/Table";

/**
 * Table of correction or overtime requests with pages.
 * list and filters come from useRequestList, filterBar shows the filters, renderActions(row) fills the last column.
 */
export default function RequestList({ kind, list, filters, filterBar, showEmployee = false, renderActions }) {
  const { items, total, error, isLoading, page, setPage, limit, reload } = list;

  return (
    <div className="space-y-4">
      {filterBar}

      <TableWrapper className="compact">
        <THead>
          {showEmployee && <TH>Employee</TH>}
          {kind.columns.map((column) => (
            <TH key={column} className="whitespace-nowrap">
              {column}
            </TH>
          ))}
          <TH>Reason</TH>
          <TH>Status</TH>
          <TH className="text-right">Actions</TH>
        </THead>
        <TBody>
          {items.length > 0 ? (
            items.map((row) => (
              <TR key={row.id}>
                {showEmployee && (
                  <TD>
                    <div className="max-w-[8rem] break-words font-medium text-ink-900">{row.user?.username}</div>
                    <div className="max-w-[8rem] truncate text-xs text-ink-500" title={row.user?.email}>
                      {row.user?.email}
                    </div>
                  </TD>
                )}
                {kind.details(row).map((text, i) => (
                  <TD key={kind.columns[i]} className="min-w-[7rem] tabular-nums">
                    {text}
                  </TD>
                ))}
                <TD className="min-w-[8.5rem] max-w-xs">
                  <span className="line-clamp-2 break-words" title={row.reason}>
                    {row.reason}
                  </span>
                </TD>
                <TD className={row.review_notes ? "min-w-[8.5rem] max-w-xs" : ""}>
                  <StatusBadge status={row.status} />
                  {row.review_notes && (
                    <p className="mt-1 break-words text-xs text-ink-500">Note: {row.review_notes}</p>
                  )}
                </TD>
                <TD>
                  <div className="flex justify-end gap-1">{renderActions(row)}</div>
                </TD>
              </TR>
            ))
          ) : (
            <EmptyRow colSpan={kind.columns.length + (showEmployee ? 4 : 3)} loading={isLoading}>
              {error ? (
                <>
                  Could not load the requests: {error} <RetryButton onClick={reload} />
                </>
              ) : (
                <NoResults filters={filters} initial={`No ${kind.name} requests are waiting for a decision.`}>
                  {kind.emptyText}
                </NoResults>
              )}
            </EmptyRow>
          )}
        </TBody>
      </TableWrapper>

      <p className="text-xs text-ink-500">All times are in WIB.</p>

      <Pagination currentPage={page} totalItems={total} itemsPerPage={limit} onPageChange={setPage} />
    </div>
  );
}
