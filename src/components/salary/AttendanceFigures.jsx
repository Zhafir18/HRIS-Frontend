/** The attendance numbers of the month a payslip is about. */
export default function AttendanceFigures({ attendance }) {
  const figures = [
    ["Working days", attendance.work_days_in_month],
    ["Present", attendance.present],
    ["Late", attendance.late],
    ["Absent", attendance.absent],
    ["Leave", attendance.leave_total],
    ["Unpaid leave", attendance.unpaid_leave],
    ["Overtime hours", attendance.overtime_hours],
    // Working days before the first or after the last day of employment.
    attendance.not_employed > 0 && ["Not employed", attendance.not_employed],
  ].filter(Boolean);

  return (
    <section aria-label="Attendance">
      <dl className="grid grid-cols-2 gap-x-6 gap-y-1.5 rounded-lg bg-ink-50 p-3 text-sm sm:grid-cols-3">
        {figures.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-2">
            <dt className="text-ink-500">{label}</dt>
            <dd className="font-medium tabular-nums text-ink-900">{value ?? "—"}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
