import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";
import { errorMessage } from "../../store/TaskStore";

export const PAGE_SIZE = 8;

/**
 * One page of correction or overtime requests, with its filter.
 * scope: "my", "team" (the department of the signed-in head) or "admin".
 */
export default function useRequestList(path, scope) {
  const [page, setPage] = useState(1);
  const [status, setStatusFilter] = useState("");
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState({ key: "", items: [], total: 0, error: "" });

  const key = JSON.stringify({ path, scope, page, status });

  useEffect(() => {
    // An answer that arrives after the filter changed is ignored.
    let isCurrent = true;
    const query = JSON.parse(key);
    api
      .get(`${query.path}/${query.scope}`, {
        params: { page: query.page, limit: PAGE_SIZE, status: query.status || undefined },
      })
      .then((res) => {
        if (!isCurrent) return;
        const items = res.data.data || [];
        // The last row of the last page is gone: go to the page that is last now.
        if (items.length === 0 && query.page > 1) {
          setPage(Math.max(1, Math.min(query.page - 1, res.data.meta?.totalPages || 1)));
          return;
        }
        setResult({ key, items, total: res.data.meta?.total || 0, error: "" });
      })
      .catch((err) => isCurrent && setResult({ key, items: [], total: 0, error: errorMessage(err) }));
    return () => {
      isCurrent = false;
    };
  }, [key, version]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);
  const setStatus = useCallback((value) => {
    setStatusFilter(value);
    setPage(1);
  }, []);

  const isLoading = result.key !== key;

  return {
    items: isLoading ? [] : result.items,
    total: result.total,
    error: isLoading ? "" : result.error,
    isLoading,
    page,
    setPage,
    status,
    setStatus,
    reload,
  };
}
