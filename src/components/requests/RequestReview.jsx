import { useState } from "react";
import useUserStore from "../../store/UserStore";
import ReviewFilters from "../filters/ReviewFilters";
import useTab from "../filters/useTab";
import Tabs from "../ui/Tabs";
import DecisionPanel from "./DecisionPanel";
import { APPROVE, REJECT, decisionRows } from "./decisions";
import RequestList from "./RequestList";
import { REQUEST_KINDS, REQUEST_TABS } from "./requestKinds";
import useRequestList from "./useRequestList";

const WITHDRAW = { ...REJECT, label: "Withdraw approval", done: "Approval withdrawn" };

const actionsFor = (row, kind, scope) => {
  if (row.status === "PENDING") return [APPROVE, REJECT];
  return row.status === "APPROVED" && kind.canWithdraw && scope === "admin" ? [WITHDRAW] : [];
};

function ReviewList({ kind, scope }) {
  const { list, filters } = useRequestList(kind.path, scope);
  const userId = useUserStore((state) => state.user?.id);
  const [target, setTarget] = useState(null); // { row, action }

  const settle = () => {
    setTarget(null);
    list.reload();
  };

  const renderActions = (row) => {
    const actions = actionsFor(row, kind, scope);
    if (actions.length === 0) return <span className="text-xs text-ink-400">Processed</span>;
    // Heads cannot decide on their own requests.
    if (scope === "team" && row.user?.id === userId) {
      return <span className="text-xs text-ink-500">Your request</span>;
    }
    return actions.map((action) => (
      <button
        key={action.label}
        type="button"
        onClick={() => setTarget({ row, action })}
        aria-label={`${action.label}: ${row.user?.username}, ${kind.details(row)[0]}`}
        className={`whitespace-nowrap rounded-md px-2.5 py-1 text-sm font-medium transition-colors ${action.className}`}
      >
        {action.label}
      </button>
    ));
  };

  return (
    <>
      <RequestList
        kind={kind}
        list={list}
        filters={filters}
        filterBar={<ReviewFilters filters={filters} list={list} />}
        showEmployee
        renderActions={renderActions}
      />

      {target && (
        <DecisionPanel
          kind={kind.id}
          request={target.row}
          actions={[target.action]}
          title={target.action === WITHDRAW ? "Withdraw approval" : `${target.action.label} ${kind.name} request`}
          rows={decisionRows(kind.id, target.row)}
          hint={target.action === WITHDRAW && "The request becomes rejected and its hours no longer count."}
          onClose={() => setTarget(null)}
          onSettled={settle}
        />
      )}
    </>
  );
}

/**
 * Correction and overtime requests with approve and reject.
 * scope "admin" lists everyone, "team" the department of the signed-in head.
 */
export default function RequestReview({ scope }) {
  const [tab, setTab] = useTab(REQUEST_TABS);

  return (
    <>
      <Tabs tabs={REQUEST_TABS} active={tab} onChange={setTab} label="Request types" />
      <ReviewList key={tab} kind={REQUEST_KINDS[tab]} scope={scope} />
    </>
  );
}
