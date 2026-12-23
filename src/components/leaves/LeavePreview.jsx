import { useEffect, useState } from "react";
import api from "../../api/axios";
import { formatDays } from "./leaveFormat";

/** Shows what a request costs while the form is being filled in. */
export default function LeavePreview({ start, end, type }) {
  const key = start && end ? `${start}|${end}|${type}` : "";
  const [result, setResult] = useState({ key: "", data: null });

  useEffect(() => {
    if (!key) return;
    let isCurrent = true;
    const timer = setTimeout(() => {
      api
        .get("/leave-requests/preview", { params: { start_date: start, end_date: end, type } })
        .then((res) => isCurrent && setResult({ key, data: res.data.data }))
        // Half-typed dates are refused; submitting reports any real problem.
        .catch(() => isCurrent && setResult({ key, data: null }));
    }, 250);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [key, start, end, type]);

  const data = result.key === key ? result.data : null;
  if (!data) return null;

  return data.problem ? (
    <p role="status" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
      {data.problem}
    </p>
  ) : (
    <p role="status" className="rounded-lg bg-ink-50 px-3 py-2 text-sm text-ink-600">
      <span className="font-medium text-ink-900">
        {data.work_days} working {data.work_days === 1 ? "day" : "days"}
      </span>
      {data.remaining_after !== null && `, ${formatDays(data.remaining_after)} left after this`}
    </p>
  );
}
