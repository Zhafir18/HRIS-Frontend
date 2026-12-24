import { useState } from "react";
import usePagedList from "../../api/usePagedList";
import ReviewFilters from "../filters/ReviewFilters";
import NoResults from "../filters/NoResults";
import { DATE, ID, REQUEST_STATUSES, TEXT, choice } from "../filters/filterFields";
import useFilters from "../filters/useFilters";
import FilterSelect from "../filters/FilterSelect";
import Badge, { StatusBadge } from "../ui/Badge";
import Pagination from "../ui/Pagination";
import RetryButton from "../ui/RetryButton";
import { TableWrapper, THead, TH, TBody, TR, TD, EmptyRow } from "../ui/Table";
import DecisionPanel from "../requests/DecisionPanel";
import { APPROVE, REJECT, decisionRows, leaveDates } from "../requests/decisions";
import { LEAVE_TYPES } from "./leaveFormat";

const PAGE_SIZE = 8;

const TYPES = Object.entries(LEAVE_TYPES).map(([value, label]) => ({ value, label }));
const TEAM_FILTERS = {
  search: TEXT,
  status: choice(REQUEST_STATUSES, "PENDING"),
  type: choice(TYPES),
  from: DATE,
  to: DATE,
};
const ADMIN_FILTERS = { ...TEAM_FILTERS, department_id: ID };

const MAX_NAMES = 3;

const shortNames = (names) =>
  names.length > MAX_NAMES
    ? `${names.slice(0, MAX_NAMES - 1).join(", ")} and ${names.length - MAX_NAMES + 1} more`
    : names.join(", ");

const actionsFor = (status, canRevise) => {
  if (status === "PENDING") return [APPROVE, REJECT];
  if (!canRevise) return [];
  return [status === "APPROVED" ? REJECT : APPROVE];
};

/**
 * Leave requests with approve and reject actions.
 * scope "admin" lists everyone and can revise decisions, "team" lists the
 * department of the signed-in head.
 */
export default function LeaveReview({ scope }) {
  const filters = useFilters(scope === "admin" ? ADMIN_FILTERS : TEAM_FILTERS);
  const list = usePagedList(`/leave-requests/${scope}`, PAGE_SIZE, filters.params, filters.paging);
  const [target, setTarget] = useState(null); // { leave, action }

  const settle = () => {
    setTarget(null);
    list.reload();
  };

  const isApproving = target?.action === APPROVE;

  return (
    <div className="space-y-4">
      <ReviewFilters filters={filters} list={list}>
        <FilterSelect
          label="Leave type"
          allLabel="All leave types"
          options={TYPES}
          value={filters.values.type}
          onChange={(type) => filters.set({ type })}
        />
      </ReviewFilters>

      <TableWrapper className="compact">
        <THead>
          <TH>Employee</TH>
          <TH>Type</TH>
          <TH>Dates</TH>
          <TH>Working days</TH>
          <TH>Reason</TH>
          <TH>Status</TH>
          <TH className="text-right">Actions</TH>
        </THead>
        <TBody>
          {list.items.length > 0 ? (
            list.items.map((leave) => (
              <TR key={leave.id}>
                <TD>
                  <div className="max-w-[8rem] break-words font-medium text-ink-900">{leave.user?.username}</div>
                  <div className="max-w-[8rem] truncate text-xs text-ink-500" title={leave.user?.email}>
                    {leave.user?.email}
                  </div>
                </TD>
                <TD>
                  <Badge tone="neutral">{LEAVE_TYPES[leave.type] || leave.type}</Badge>
                </TD>
                <TD className="whitespace-nowrap">
                  {leaveDates(leave)}
                  {leave.also_off?.length > 0 && (
                    <div
                      className="max-w-[12rem] whitespace-normal text-xs text-ink-500 [overflow-wrap:anywhere]"
                      title={leave.also_off.join(", ")}
                    >
                      Also off: {shortNames(leave.also_off)}
                    </div>
                  )}
                </TD>
                <TD className="tabular-nums">{leave.work_days ?? "—"}</TD>
                <TD className="min-w-[8.5rem] max-w-[12rem]">
                  <span className="line-clamp-2 break-words" title={leave.reason}>
                    {leave.reason}
                  </span>
                </TD>
                <TD>
                  <StatusBadge status={leave.status} />
                </TD>
                <TD>
                  <div className="flex justify-end gap-1">
                    {actionsFor(leave.status, scope === "admin").map((action) => (
                      <button
                        key={action.status}
                        type="button"
                        onClick={() => setTarget({ leave, action })}
                        className={`rounded-md px-2.5 py-1 text-sm font-medium transition-colors ${action.className}`}
                      >
                        {action.label}
                      </button>
                    ))}
                    {leave.status !== "PENDING" && scope !== "admin" && (
                      <span className="text-xs text-ink-400">Processed</span>
                    )}
                  </div>
                </TD>
              </TR>
            ))
          ) : (
            <EmptyRow colSpan={7} loading={list.isLoading}>
              {list.error ? (
                <>
                  Could not load the requests: {list.error} <RetryButton onClick={list.reload} />
                </>
              ) : (
                <NoResults filters={filters} initial="No leave requests are waiting for a decision.">
                  No leave requests yet.
                </NoResults>
              )}
            </EmptyRow>
          )}
        </TBody>
      </TableWrapper>

      <Pagination
        currentPage={list.page}
        totalItems={list.total}
        itemsPerPage={PAGE_SIZE}
        onPageChange={list.setPage}
      />

      {target && (
        <DecisionPanel
          kind="leave"
          request={target.leave}
          actions={[target.action]}
          title={isApproving ? "Approve leave request" : "Reject leave request"}
          rows={decisionRows("leave", target.leave)}
          hint={
            !isApproving &&
            target.leave.status === "APPROVED" &&
            "This leave was already approved. Rejecting it gives the days back."
          }
          notePlaceholder={isApproving ? "Enjoy your time off!" : "Reason for rejection"}
          onClose={() => setTarget(null)}
          onSettled={settle}
        />
      )}
    </div>
  );
}
