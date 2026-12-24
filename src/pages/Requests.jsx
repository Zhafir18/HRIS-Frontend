import { useState } from "react";
import Swal from "sweetalert2";
import { notify } from "../store/NotificationStore";
import api from "../api/axios";
import Wrapper from "../components/layouts/Wrapper";
import FilterBar from "../components/filters/FilterBar";
import StatusFilter from "../components/filters/StatusFilter";
import useTab from "../components/filters/useTab";
import CorrectionPanel from "../components/requests/CorrectionPanel";
import OvertimePanel from "../components/requests/OvertimePanel";
import RequestList from "../components/requests/RequestList";
import { REQUEST_KINDS, REQUEST_TABS } from "../components/requests/requestKinds";
import useRequestList from "../components/requests/useRequestList";
import Button from "../components/ui/Button";
import PageHeader from "../components/ui/PageHeader";
import Tabs from "../components/ui/Tabs";
import { errorMessage } from "../store/TaskStore";

const TEXTS = {
  corrections: {
    button: "Request correction",
    FormPanel: CorrectionPanel,
    description: "Ask for the right times on a day you could not check in or out.",
  },
  overtime: {
    button: "Request overtime",
    FormPanel: OvertimePanel,
    description: "An end time at or before the start time means the next day.",
  },
};

function MyRequestList({ tab }) {
  const kind = REQUEST_KINDS[tab];
  const { button, description, FormPanel } = TEXTS[tab];
  const { list, filters } = useRequestList(kind.path, "my");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const closeForm = () => setIsFormOpen(false);

  const cancel = async (id) => {
    const { isConfirmed } = await Swal.fire({
      title: "Cancel this request?",
      text: "You can only cancel requests that are still pending.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Cancel request",
      cancelButtonText: "Keep it",
      confirmButtonColor: "#e11d48",
      cancelButtonColor: "#565651",
      reverseButtons: true,
    });
    if (!isConfirmed) return;
    try {
      await api.delete(`${kind.path}/${id}`);
      notify("Request cancelled");
    } catch (err) {
      Swal.fire({ icon: "error", title: "Could not cancel", text: errorMessage(err) });
    }
    list.reload();
  };

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-500">{description}</p>
        <Button onClick={() => setIsFormOpen(true)} className="shrink-0">
          {button}
        </Button>
      </div>

      <RequestList
        kind={kind}
        list={list}
        filters={filters}
        filterBar={
          <FilterBar filters={filters} list={list} unit={["request", "requests"]}>
            <StatusFilter filters={filters} />
          </FilterBar>
        }
        renderActions={(row) =>
          row.status === "PENDING" ? (
            <button
              type="button"
              onClick={() => cancel(row.id)}
              className="rounded-md px-2.5 py-1 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
            >
              Cancel
            </button>
          ) : (
            <span className="text-xs text-ink-400">—</span>
          )
        }
      />

      {isFormOpen && (
        <FormPanel
          onClose={closeForm}
          onSaved={() => {
            closeForm();
            list.reload();
          }}
        />
      )}
    </>
  );
}

export default function Requests() {
  const [tab, setTab] = useTab(REQUEST_TABS);

  return (
    <Wrapper>
      <div className="space-y-6">
        <PageHeader title="My requests" description="Correct your attendance and ask for overtime." />
        <Tabs tabs={REQUEST_TABS} active={tab} onChange={setTab} label="Request types" />
        <MyRequestList key={tab} tab={tab} />
      </div>
    </Wrapper>
  );
}
