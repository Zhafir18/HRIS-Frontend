/**
 * Badge — small status pill. Tones map to the semantic meaning of the label,
 * not to the label text itself, so callers keep control of wording.
 */
const TONES = {
  neutral: "bg-ink-100 text-ink-600",
  brand: "bg-brand-50 text-brand-700",
  success: "bg-emerald-50 text-emerald-700",
  warning: "bg-amber-50 text-amber-700",
  danger: "bg-rose-50 text-rose-700",
};

export default function Badge({ tone = "neutral", children, className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${TONES[tone] || TONES.neutral} ${className}`}
    >
      {children}
    </span>
  );
}

const STATUS_TONES = {
  APPROVED: "success",
  PAID: "success",
  NORMAL: "success",
  PRESENT: "success",
  PENDING: "warning",
  LATE: "warning",
  TELAT: "warning",
  REJECTED: "danger",
  ABSENT: "danger",
};

export function StatusBadge({ status, className = "" }) {
  if (!status) return <span className="text-ink-400">—</span>;
  const tone = STATUS_TONES[String(status).toUpperCase()] || "neutral";
  return (
    <Badge tone={tone} className={`capitalize ${className}`}>
      {String(status).toLowerCase()}
    </Badge>
  );
}
