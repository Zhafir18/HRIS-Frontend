import Checkbox from "../ui/Checkbox";
import RetryButton from "../ui/RetryButton";
import Skeleton from "../ui/Skeleton";
import { formatCurrency } from "./money";
import Notice from "./Notice";
import { noticeText } from "./statutory";

/** The part of the payslip form about BPJS and PPh 21, which the server calculates. */
export default function StatutoryFields({ isOn, onToggle, isLeaving, onLeaving, isDecember, result }) {
  const { data, error, isCurrent, reload } = result;

  return (
    <fieldset className="space-y-3">
      <legend className="mb-2 text-sm font-medium text-ink-700">BPJS and PPh 21</legend>
      <Checkbox id="payslip-statutory" label="Calculate automatically" checked={isOn} onChange={onToggle} />
      {!isOn && (
        <p className="text-sm text-ink-500">
          Add these lines by hand. This month then has no tax data for the PPh 21 calculation in December.
        </p>
      )}
      {isOn && !isDecember && (
        <Checkbox
          id="payslip-final"
          label="Last payslip, the employee is leaving"
          hint="Settles PPh 21 for the whole year now."
          checked={isLeaving}
          onChange={onLeaving}
        />
      )}

      {error && (
        <p role="alert" className="text-sm text-rose-600">
          Could not calculate BPJS and PPh 21: {error} <RetryButton onClick={reload} />
        </p>
      )}
      {isOn && !data && !error && <Skeleton className="h-24 w-full" />}
      {data && (
        <div aria-busy={!isCurrent} className={`space-y-3 transition-opacity ${isCurrent ? "" : "opacity-50"}`}>
          <p className="text-xs text-ink-500">
            Of the lines above, only the suggested ones for absence lower the taxed income. Change those instead of
            adding your own.
          </p>
          {data.items.length > 0 && (
            <dl className="divide-y divide-ink-100 rounded-lg bg-ink-50 px-3 text-sm">
              {data.items.map(({ type, label, amount }) => (
                <div key={label} className="flex justify-between gap-4 py-2 text-ink-700">
                  <dt>{label}</dt>
                  <dd className="shrink-0 tabular-nums">
                    {type === "EARNING" ? "+" : "−"} {formatCurrency(amount)}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          {data.notices.map((notice) => (
            <Notice key={notice.code}>{noticeText(notice)}</Notice>
          ))}
        </div>
      )}
    </fieldset>
  );
}
