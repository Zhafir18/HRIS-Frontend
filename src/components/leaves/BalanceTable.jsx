import { TableWrapper, THead, TH, TBody, TR, TD, EmptyRow } from "../ui/Table";

/** One row per employee: { user, balance }. Pass onEdit to show the edit action. */
export default function BalanceTable({ rows, loading, emptyText, onEdit }) {
  return (
    <TableWrapper>
      <THead>
        <TH>Employee</TH>
        <TH>Yearly quota</TH>
        <TH>Carried over</TH>
        <TH>Adjustment</TH>
        <TH>Used</TH>
        <TH>Pending</TH>
        <TH>Left</TH>
        {onEdit && <TH className="text-right">Actions</TH>}
      </THead>
      <TBody>
        {rows.length > 0 ? (
          rows.map(({ user, balance }) => (
            <TR key={user.id}>
              <TD>
                <div className="font-medium text-ink-900">{user.username}</div>
                <div className="text-xs text-ink-500">{user.department || "No department"}</div>
              </TD>
              <TD className="tabular-nums">{balance.quota}</TD>
              <TD className="tabular-nums">{balance.carried}</TD>
              <TD className="tabular-nums">
                {balance.adjustment > 0 ? `+${balance.adjustment}` : balance.adjustment}
              </TD>
              <TD className="tabular-nums">{balance.used}</TD>
              <TD className="tabular-nums">{balance.pending}</TD>
              <TD>
                <span
                  className={`font-medium tabular-nums ${
                    balance.remaining < 0 ? "text-rose-600" : "text-ink-900"
                  }`}
                >
                  {balance.remaining}
                </span>
              </TD>
              {onEdit && (
                <TD>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => onEdit({ user, balance })}
                      className="rounded-md px-2.5 py-1 text-sm font-medium text-brand-600 transition-colors hover:bg-brand-50"
                    >
                      Edit
                    </button>
                  </div>
                </TD>
              )}
            </TR>
          ))
        ) : (
          <EmptyRow colSpan={onEdit ? 8 : 7}>{loading ? "Loading…" : emptyText}</EmptyRow>
        )}
      </TBody>
    </TableWrapper>
  );
}
