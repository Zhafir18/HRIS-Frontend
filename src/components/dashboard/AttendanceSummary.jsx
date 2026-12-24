import { formatTime } from "../attendance/attendanceFormat";
import { StatusBadge } from "../ui/Badge";

export default function AttendanceSummary({ data }) {
  let totalHours = "—";

  if (data?.log_in_time && data?.log_out_time) {
    const diff = new Date(data.log_out_time) - new Date(data.log_in_time);
    totalHours = `${(diff / (1000 * 60 * 60)).toFixed(1)} h`;
  }

  const items = [
    { label: "Check in (WIB)", value: formatTime(data?.log_in_time) },
    { label: "Check out (WIB)", value: formatTime(data?.log_out_time) },
    { label: "Total hours", value: totalHours },
  ];

  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-ink-200 bg-ink-200 sm:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="bg-surface px-4 py-3">
          <dt className="text-xs text-ink-500">{item.label}</dt>
          <dd className="mt-1 text-sm font-medium tabular-nums text-ink-900">
            {item.value}
          </dd>
        </div>
      ))}

      <div className="bg-surface px-4 py-3">
        <dt className="text-xs text-ink-500">Status</dt>
        <dd className="mt-1">
          <StatusBadge status={data?.status} />
        </dd>
      </div>
    </dl>
  );
}
