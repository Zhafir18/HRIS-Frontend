import FilterSelect from "./FilterSelect";
import { REQUEST_STATUSES } from "./filterFields";

/** Pending, approved or rejected. */
export default function StatusFilter({ filters }) {
  return (
    <FilterSelect
      label="Status"
      allLabel="All statuses"
      options={REQUEST_STATUSES}
      value={filters.values.status}
      onChange={(status) => filters.set({ status })}
    />
  );
}
