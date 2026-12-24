import { useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";

const PAGE = /^[1-9]\d{0,5}$/;

/**
 * Filters and page number of a list, kept in the address so they survive a reload
 * and the back button. fields says per name which values count (see filterFields);
 * anything else in the address is ignored. An empty value means "all".
 */
export default function useFilters(fields) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { pathname } = useLocation();
  const [resets, setResets] = useState(0);
  const names = Object.keys(fields);
  const initialOf = (name) => fields[name].initial ?? "";

  const read = (name) => {
    const value = searchParams.get(name);
    const { isValid, isRequired } = fields[name];
    const isKnown = value === "" ? !isRequired : value !== null && isValid(value);
    return isKnown ? value : initialOf(name);
  };

  const values = Object.fromEntries(names.map((name) => [name, read(name)]));
  // Half a period, or one that ends before it starts, selects nothing useful.
  if ("from" in values && !(values.from && values.to && values.from <= values.to)) {
    values.from = "";
    values.to = "";
  }

  const update = (change) => {
    // The page can still be on screen for a moment after someone went to another one.
    if (window.location.pathname !== pathname) return;
    const next = new URLSearchParams(window.location.search);
    change(next);
    setSearchParams(next, { replace: true });
  };

  const set = (changes) =>
    update((next) => {
      next.delete("page");
      for (const [name, value] of Object.entries(changes)) {
        if (value === initialOf(name)) next.delete(name);
        else next.set(name, value);
      }
    });

  const setPage = (page) =>
    update((next) => {
      if (page === 1) next.delete("page");
      else next.set("page", page);
    });

  const reset = () => {
    setResets(resets + 1);
    set(Object.fromEntries(names.map((name) => [name, initialOf(name)])));
  };

  const used = names.filter((name) => values[name] && !fields[name].isRequired);
  const page = searchParams.get("page");

  return {
    values,
    /** The filters in use, for a request. */
    params: Object.fromEntries(names.filter((name) => values[name]).map((name) => [name, values[name]])),
    set,
    reset,
    resets, // changes on every reset, to drop text that is not in the address yet
    isUsed: used.length > 0,
    isChanged: names.some((name) => values[name] !== initialOf(name)),
    // A period counts once; the search box is always in view.
    hiddenCount: used.filter((name) => name !== "search" && name !== "to").length,
    paging: [PAGE.test(page) ? Number(page) : 1, setPage],
  };
}
