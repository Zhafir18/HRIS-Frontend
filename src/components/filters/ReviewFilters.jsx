import DateRangeFilter from "./DateRangeFilter";
import FilterBar from "./FilterBar";
import FilterSelect from "./FilterSelect";
import StatusFilter from "./StatusFilter";
import useDepartmentOptions from "./useDepartmentOptions";

/** Filters for requests that need a decision. The department is there if the page has a filter for it. */
export default function ReviewFilters({ filters, list, children }) {
  const { values, set } = filters;
  const hasDepartment = "department_id" in values;
  const departments = useDepartmentOptions(hasDepartment);

  return (
    <FilterBar filters={filters} list={list} unit={["request", "requests"]} searchLabel="Search name or email">
      <StatusFilter filters={filters} />
      {children}
      <DateRangeFilter from={values.from} to={values.to} onChange={set} />
      {hasDepartment && (
        <FilterSelect
          label="Department"
          allLabel="All departments"
          options={departments}
          value={values.department_id}
          onChange={(department_id) => set({ department_id })}
        />
      )}
    </FilterBar>
  );
}
