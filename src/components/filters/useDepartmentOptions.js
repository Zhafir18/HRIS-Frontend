import { useEffect } from "react";
import useAdminStore from "../../store/AdminStore";

/** Departments for a filter. Without them everyone can still be shown, so an error is not reported. */
export default function useDepartmentOptions(isNeeded = true) {
  const departments = useAdminStore((s) => s.departments);
  const fetchDepartments = useAdminStore((s) => s.fetchDepartments);

  useEffect(() => {
    if (isNeeded) fetchDepartments().catch(() => {});
  }, [isNeeded, fetchDepartments]);

  return departments.map(({ id, name }) => ({ value: id, label: name }));
}
