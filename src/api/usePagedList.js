import { useEffect, useState } from "react";
import { errorMessage } from "../store/TaskStore";
import api from "./axios";

const NOT_LOADED = { key: "", items: [], total: 0, error: "" };

/**
 * One page of a paged endpoint, kept in the component that shows it.
 * Pass no url while it is not known yet; the list then counts as loading.
 */
export default function usePagedList(url, limit, filters = {}) {
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState(NOT_LOADED);

  const key = JSON.stringify({ url, params: { ...filters, page, limit } });

  useEffect(() => {
    const query = JSON.parse(key);
    if (!query.url) return;
    // An answer that arrives after the page or filter changed is ignored.
    let isCurrent = true;
    api
      .get(query.url, { params: query.params })
      .then((res) => {
        if (!isCurrent) return;
        const items = res.data.data || [];
        const { page: asked } = query.params;
        // The last row of the last page is gone: go to the page that is last now.
        if (items.length === 0 && asked > 1) {
          setPage(Math.max(1, Math.min(asked - 1, res.data.meta?.totalPages || 1)));
          return;
        }
        setResult({ key, items, total: res.data.meta?.total || 0, error: "" });
      })
      .catch((err) => isCurrent && setResult({ key, items: [], total: 0, error: errorMessage(err) }));
    return () => {
      isCurrent = false;
    };
  }, [key, version]);

  // Rows stay until the new ones arrive; an old error goes away at once.
  const reload = () => {
    setResult((old) => (old.error ? NOT_LOADED : old));
    setVersion((value) => value + 1);
  };
  const isLoading = result.key !== key;

  return {
    items: isLoading ? [] : result.items,
    total: result.total,
    error: isLoading ? "" : result.error,
    isLoading,
    page,
    setPage,
    limit,
    reload,
  };
}
