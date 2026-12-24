import { wibDate } from "../attendance/workHours";
import { formatDays } from "./leaveFormat";

export default function LeaveBalanceCard({ balance }) {
  if (!balance) return null;

  const isUpcoming = balance.year > Number(wibDate().slice(0, 4));
  const parts = [
    ["Yearly quota", balance.quota],
    ["Carried over", balance.carried],
    balance.adjustment !== 0 && [
      "Adjustment",
      balance.adjustment > 0 ? `+${balance.adjustment}` : balance.adjustment,
    ],
    ["Used", balance.used],
    ["Pending", balance.pending],
  ].filter(Boolean);

  return (
    <section
      aria-label="Annual leave balance"
      className="surface flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between"
    >
      <div>
        <p className="text-sm text-ink-500">Annual leave left in {balance.year}</p>
        <p
          className={`mt-1 text-2xl font-semibold tabular-nums tracking-tight ${
            balance.remaining < 0 ? "text-rose-600" : "text-ink-900"
          }`}
        >
          {formatDays(balance.remaining)}
        </p>
        {isUpcoming && (
          <p className="mt-1 text-xs text-ink-500">
            Your quota starts on 1 January {balance.year}. Leave before that is not counted.
          </p>
        )}
      </div>
      <dl className="flex flex-wrap gap-x-8 gap-y-3">
        {parts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-ink-500">{label}</dt>
            <dd className="mt-0.5 text-sm font-medium tabular-nums text-ink-900">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
