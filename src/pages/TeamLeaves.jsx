import { useCallback, useEffect } from "react";
import Swal from "sweetalert2";
import Wrapper from "../components/layouts/Wrapper";
import useTab from "../components/filters/useTab";
import BalanceTable from "../components/leaves/BalanceTable";
import LeaveCalendar from "../components/leaves/LeaveCalendar";
import LeaveReview from "../components/leaves/LeaveReview";
import PageHeader from "../components/ui/PageHeader";
import Tabs from "../components/ui/Tabs";
import useLeaveStore from "../store/LeaveStore";
import { errorMessage } from "../store/TaskStore";
import useUserStore from "../store/UserStore";
import Forbidden from "./Forbidden";

const TABS = [
  { id: "requests", label: "Requests" },
  { id: "calendar", label: "Calendar" },
  { id: "balances", label: "Balances" },
];

function TeamBalances() {
  const { teamBalances, fetchTeamBalances, loading } = useLeaveStore();

  const load = useCallback(
    () =>
      fetchTeamBalances().catch((err) =>
        Swal.fire({ icon: "error", title: "Could not load balances", text: errorMessage(err) }),
      ),
    [fetchTeamBalances],
  );

  useEffect(() => {
    load();
  }, [load]);

  return (
    <BalanceTable
      rows={teamBalances}
      loading={loading}
      emptyText="Your department has no other members yet."
    />
  );
}

export default function TeamLeaves() {
  const user = useUserStore((state) => state.user);
  const [tab, setTab] = useTab(TABS);

  if (user && !user.is_head) {
    return (
      <Wrapper>
        <Forbidden />
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      <div className="space-y-6">
        <PageHeader
          title="Team leaves"
          description="Review time off for the members of your department."
        />
        <Tabs tabs={TABS} active={tab} onChange={setTab} label="Team leave views" />
        {user && tab === "requests" && <LeaveReview scope="team" />}
        {user && tab === "calendar" && <LeaveCalendar scope="team" />}
        {user && tab === "balances" && <TeamBalances />}
      </div>
    </Wrapper>
  );
}
