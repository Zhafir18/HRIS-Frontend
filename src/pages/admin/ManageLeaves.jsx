import Wrapper from "../../components/layouts/Wrapper";
import useTab from "../../components/filters/useTab";
import AllowanceManager from "../../components/leaves/AllowanceManager";
import LeaveCalendar from "../../components/leaves/LeaveCalendar";
import LeaveReview from "../../components/leaves/LeaveReview";
import PageHeader from "../../components/ui/PageHeader";
import Tabs from "../../components/ui/Tabs";

const TABS = [
  { id: "requests", label: "Requests" },
  { id: "calendar", label: "Calendar" },
  { id: "allowances", label: "Allowances" },
];

export default function ManageLeaves() {
  const [tab, setTab] = useTab(TABS);

  return (
    <Wrapper>
      <div className="space-y-6">
        <PageHeader
          title="Leave requests"
          description="Review time-off requests and set annual leave quotas."
        />
        <Tabs tabs={TABS} active={tab} onChange={setTab} label="Leave views" />
        {tab === "requests" && <LeaveReview scope="admin" />}
        {tab === "calendar" && <LeaveCalendar scope="admin" />}
        {tab === "allowances" && <AllowanceManager />}
      </div>
    </Wrapper>
  );
}
