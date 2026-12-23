import { useState } from "react";
import usePagedList from "../../api/usePagedList";

const PAGE_SIZE = 8;

/**
 * One page of correction or overtime requests, with its status filter.
 * scope: "my", "team" (the department of the signed-in head) or "admin".
 */
export default function useRequestList(path, scope) {
  const [status, setStatusFilter] = useState("");
  const list = usePagedList(`${path}/${scope}`, PAGE_SIZE, { status: status || undefined });

  const setStatus = (value) => {
    setStatusFilter(value);
    list.setPage(1);
  };

  return { ...list, status, setStatus };
}
