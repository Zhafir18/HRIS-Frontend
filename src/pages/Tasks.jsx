import Wrapper from "../components/layouts/Wrapper";
import useTab from "../components/filters/useTab";
import RequestInbox from "../components/requests/RequestInbox";
import TaskBoard from "../components/tasks/TaskBoard";
import PageHeader from "../components/ui/PageHeader";
import Tabs from "../components/ui/Tabs";
import useInboxStore from "../store/InboxStore";
import useUserStore from "../store/UserStore";

const TABS = [
  { id: "requests", label: "Requests" },
  { id: "board", label: "Board" },
];

function AdminTasks() {
  const [tab, setTab] = useTab(TABS);
  const mine = useInboxStore((state) => state.counts?.mine);
  const tabs = (
    <Tabs
      tabs={TABS.map((item) => (item.id === "requests" && mine > 0 ? { ...item, label: `Requests (${mine})` } : item))}
      active={tab}
      onChange={setTab}
      label="Task views"
    />
  );

  if (tab === "board") return <TaskBoard tabs={tabs} />;
  return (
    <>
      <PageHeader title="Tasks" description="Requests from employees that wait for a decision." />
      {tabs}
      <RequestInbox />
    </>
  );
}

export default function Tasks() {
  const isAdmin = useUserStore((state) => state.user?.role?.name === "Admin");

  return (
    <Wrapper>
      <div className="space-y-6">{isAdmin ? <AdminTasks /> : <TaskBoard />}</div>
    </Wrapper>
  );
}
