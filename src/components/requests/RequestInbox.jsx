import { useEffect, useEffectEvent, useState } from "react";
import usePagedList from "../../api/usePagedList";
import useInboxStore from "../../store/InboxStore";
import useNotificationStore from "../../store/NotificationStore";
import FilterBar from "../filters/FilterBar";
import FilterSelect from "../filters/FilterSelect";
import NoResults from "../filters/NoResults";
import { TEXT, choice, requiredChoice } from "../filters/filterFields";
import useFilters from "../filters/useFilters";
import { LEAVE_TYPES, formatDays } from "../leaves/leaveFormat";
import Badge from "../ui/Badge";
import Pagination from "../ui/Pagination";
import RetryButton from "../ui/RetryButton";
import Skeleton from "../ui/Skeleton";
import DecisionPanel from "./DecisionPanel";
import { APPROVE, REJECT, decisionRows, leaveDates } from "./decisions";
import { REQUEST_KINDS } from "./requestKinds";

const PAGE_SIZE = 10;

const SCOPES = [
  { value: "mine", label: "Needs you" },
  { value: "heads", label: "Waiting for head" },
];
const KINDS = [
  { value: "leave", label: "Leave" },
  { value: "corrections", label: "Correction" },
  { value: "overtime", label: "Overtime" },
];
const FILTERS = { scope: requiredChoice(SCOPES, "mine"), kind: choice(KINDS), search: TEXT };

const waitingText = (days) => (days === 0 ? "Sent today" : `Waiting ${formatDays(days)}`);

const summaryOf = (row) => {
  if (row.kind === "leave") {
    return [LEAVE_TYPES[row.type] || row.type, leaveDates(row), formatDays(row.work_days)];
  }
  const details = REQUEST_KINDS[row.kind].details(row);
  // A correction shows what is asked for; what is on record is in the panel.
  return row.kind === "corrections" ? [details[0], details[2]] : details;
};

function RequestCard({ row, onOpen }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      data-request-id={row.id}
      className={`flex w-full flex-col gap-2 rounded-lg border bg-surface p-4 text-left shadow-card transition-colors sm:flex-row sm:items-center sm:gap-4 ${
        row.urgent ? "border-rose-300 hover:border-rose-400" : "border-ink-200 hover:border-ink-300"
      }`}
    >
      <span className="flex items-center gap-2 sm:w-24 sm:shrink-0">
        <Badge tone="brand">{KINDS.find(({ value }) => value === row.kind).label}</Badge>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block break-words text-sm font-medium text-ink-900">
          {row.user.username}
          <span className="font-normal text-ink-500"> · {row.department ?? "No department"}</span>
        </span>
        <span className="mt-0.5 block break-words text-sm text-ink-600">{summaryOf(row).join(" · ")}</span>
      </span>
      <span className="flex shrink-0 flex-wrap items-center gap-2 text-xs text-ink-500">
        {row.head_is_late && <Badge tone="warning">Head has not decided</Badge>}
        {row.urgent && <Badge tone="danger">Urgent</Badge>}
        {waitingText(row.waiting_days)}
      </span>
    </button>
  );
}

/** Every request that waits for a decision, as a to-do list for Admins. */
export default function RequestInbox() {
  const filters = useFilters(FILTERS);
  const { values, set } = filters;
  const list = usePagedList("/request-inbox", PAGE_SIZE, filters.params, filters.paging);
  const counts = useInboxStore((state) => state.counts);
  const latestNotification = useNotificationStore((state) => state.notifications[0]?.id);
  const [open, setOpen] = useState(null);

  const reload = useEffectEvent(() => list.reload());
  // A new request comes with a notification.
  useEffect(() => {
    if (latestNotification) reload();
  }, [latestNotification]);

  const finish = () => {
    setOpen(null);
    list.reload();
  };

  const [employee, ...details] = open ? decisionRows(open.kind, open) : [];

  return (
    <div className="space-y-4">
      <FilterBar
        filters={filters}
        list={list}
        unit={["request", "requests"]}
        searchLabel="Search name or email"
        leading={
          <FilterSelect
            label="Who decides"
            options={SCOPES.map(({ value, label }) => ({
              value,
              label: counts ? `${label} (${counts[value]})` : label,
            }))}
            value={values.scope}
            onChange={(scope) => set({ scope })}
          />
        }
      >
        <FilterSelect
          label="Request type"
          allLabel="All types"
          options={KINDS}
          value={values.kind}
          onChange={(kind) => set({ kind })}
        />
      </FilterBar>

      {values.scope === "heads" && (
        <p className="text-sm text-ink-500">
          The department head should decide these. After 2 days, or when urgent, they move to Needs you.
        </p>
      )}

      {list.isLoading ? (
        <div role="status" className="space-y-2">
          <span className="sr-only">Loading</span>
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-2.5 rounded-lg border border-ink-200 bg-surface p-4">
              <Skeleton className="h-3.5 w-48 max-w-full" />
              <Skeleton className="h-3 w-72 max-w-full" />
            </div>
          ))}
        </div>
      ) : list.items.length > 0 ? (
        <ul className="space-y-2">
          {list.items.map((row) => (
            <li key={row.id}>
              <RequestCard row={row} onOpen={() => setOpen(row)} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="surface px-5 py-12 text-center text-sm text-ink-500">
          {list.error ? (
            <>
              Could not load the requests: {list.error} <RetryButton onClick={list.reload} />
            </>
          ) : filters.isChanged ? (
            <NoResults filters={filters} />
          ) : values.scope === "heads" ? (
            "No requests are waiting for a department head."
          ) : (
            "You are all caught up. New requests will show up here."
          )}
        </p>
      )}

      <Pagination
        currentPage={list.page}
        totalItems={list.total}
        itemsPerPage={PAGE_SIZE}
        onPageChange={list.setPage}
      />

      {open && (
        <DecisionPanel
          key={open.id}
          kind={open.kind}
          request={open}
          actions={[REJECT, APPROVE]}
          title={`${open.kind === "leave" ? "Leave" : KINDS.find(({ value }) => value === open.kind).label} request`}
          rows={[
            employee,
            ["Department", open.department ?? "None"],
            ...details,
            ["Sent", open.waiting_days === 0 ? "Today" : `${formatDays(open.waiting_days)} ago`],
          ]}
          hint={open.head_is_late && "The department head has not decided this yet. You can decide it instead."}
          onClose={() => setOpen(null)}
          onSettled={finish}
        />
      )}
    </div>
  );
}
