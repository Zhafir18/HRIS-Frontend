/** Something to check before a payslip is saved. */
export default function Notice({ children }) {
  return (
    <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-700">{children}</p>
  );
}
