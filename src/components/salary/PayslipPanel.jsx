import { useState } from "react";
import Swal from "sweetalert2";
import downloadFile from "../../api/download";
import { StatusBadge } from "../ui/Badge";
import Button from "../ui/Button";
import SidePanel from "../ui/SidePanel";
import AttendanceFigures from "./AttendanceFigures";
import { formatCurrency } from "./money";
import { paymentDate, periodLabel } from "./payslip";

function Row({ label, value, isStrong = false }) {
  return (
    <div className={`flex justify-between gap-4 py-2 ${isStrong ? "font-semibold text-ink-900" : "text-ink-700"}`}>
      <dt className="min-w-0 [overflow-wrap:anywhere]">{label}</dt>
      <dd className="shrink-0 tabular-nums">{value}</dd>
    </div>
  );
}

/** One payslip with its lines. Slips from before lines existed only have an amount. */
export default function PayslipPanel({ slip, onClose }) {
  const [isDownloading, setIsDownloading] = useState(false);
  const period = periodLabel(slip.year, slip.month);

  const download = async () => {
    setIsDownloading(true);
    try {
      const month = String(slip.month).padStart(2, "0");
      await downloadFile(`/salary/${slip.id}/pdf`, `payslip-${slip.year}-${month}.pdf`);
    } catch (err) {
      Swal.fire({ icon: "error", title: "Could not download the PDF", text: err.message });
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <SidePanel onClose={onClose} title={`Payslip ${period}`}>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4 text-sm">
          <div className="min-w-0">
            <p className="break-words font-medium text-ink-900">{slip.user?.username}</p>
            {slip.status === "PAID" && <p className="text-ink-500">Paid on {paymentDate(slip)}</p>}
          </div>
          <StatusBadge status={slip.status} />
        </div>

        <dl className="divide-y divide-ink-100 text-sm">
          {slip.items ? (
            <>
              <Row label="Base salary" value={formatCurrency(slip.base_salary)} />
              {slip.items.map(({ type, label, amount }, i) => (
                <Row key={i} label={label} value={`${type === "EARNING" ? "+" : "−"} ${formatCurrency(amount)}`} />
              ))}
              <Row label="Net pay" value={formatCurrency(slip.amount)} isStrong />
            </>
          ) : (
            <Row label="Amount" value={formatCurrency(slip.amount)} isStrong />
          )}
        </dl>

        {slip.attendance && <AttendanceFigures attendance={slip.attendance} />}

        <Button onClick={download} loading={isDownloading} className="w-full">
          Download PDF
        </Button>
      </div>
    </SidePanel>
  );
}
