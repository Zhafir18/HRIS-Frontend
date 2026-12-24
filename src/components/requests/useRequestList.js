import usePagedList from "../../api/usePagedList";
import { DATE, ID, REQUEST_STATUSES, TEXT, choice } from "../filters/filterFields";
import useFilters from "../filters/useFilters";

const PAGE_SIZE = 8;

const TEAM_FILTERS = { search: TEXT, status: choice(REQUEST_STATUSES, "PENDING"), from: DATE, to: DATE };
const FILTERS = {
  my: { status: choice(REQUEST_STATUSES) },
  team: TEAM_FILTERS,
  admin: { ...TEAM_FILTERS, department_id: ID },
};

/**
 * One page of correction or overtime requests, with its filters.
 * scope: "my", "team" (the department of the signed-in head) or "admin".
 */
export default function useRequestList(path, scope) {
  const filters = useFilters(FILTERS[scope]);
  const list = usePagedList(`${path}/${scope}`, PAGE_SIZE, filters.params, filters.paging);
  return { list, filters };
}
