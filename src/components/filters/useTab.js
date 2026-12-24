import { useSearchParams } from "react-router-dom";

/** The open tab, kept in the address. Each tab has its own filters, so a switch drops them. */
export default function useTab(tabs) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [first] = tabs;
  const open = tabs.find(({ id }) => id === searchParams.get("tab")) ?? first;
  const setTab = (id) => {
    if (id !== open.id) setSearchParams(id === first.id ? {} : { tab: id }, { replace: true });
  };
  return [open.id, setTab];
}
