import { useCallback, useState } from "react";
import usePagedList from "../api/usePagedList";
import useUserStore from "../store/UserStore";
import Wrapper from "../components/layouts/Wrapper";
import { formatCurrency } from "../components/salary/money";
import { paymentDate, periodLabel } from "../components/salary/payslip";
import PayslipPanel from "../components/salary/PayslipPanel";
import Pagination from "../components/ui/Pagination";
import RetryButton from "../components/ui/RetryButton";
import PageHeader from "../components/ui/PageHeader";
import { StatusBadge } from "../components/ui/Badge";
import { TableWrapper, THead, TH, TBody, TR, TD, EmptyRow } from "../components/ui/Table";

const PAGE_SIZE = 8;

export default function Salary() {
  const userId = useUserStore((state) => state.user?.id);
  // Without the id an Admin would get everyone's slips here.
  const list = usePagedList(userId && "/salary", PAGE_SIZE, { userId });
  const [selected, setSelected] = useState(null);
  const closePanel = useCallback(() => setSelected(null), []);

  return (
    <Wrapper>
      <div className="space-y-6">
        <PageHeader
          title="My salary slips"
          description="Monthly salary records issued to you."
        />

        <TableWrapper>
          <THead>
            <TH>Period</TH>
            <TH className="text-right">Amount</TH>
            <TH>Status</TH>
            <TH>Payment date</TH>
            <TH className="text-right">Actions</TH>
          </THead>
          <TBody>
            {list.items.length > 0 ? (
              list.items.map((slip) => (
                <TR key={slip.id}>
                  <TD className="font-medium text-ink-900">{periodLabel(slip.year, slip.month)}</TD>
                  <TD className="whitespace-nowrap text-right font-medium tabular-nums text-ink-900">
                    {formatCurrency(slip.amount)}
                  </TD>
                  <TD>
                    <StatusBadge status={slip.status} />
                  </TD>
                  <TD className="whitespace-nowrap">{paymentDate(slip)}</TD>
                  <TD className="text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(slip)}
                      aria-label={`View payslip of ${periodLabel(slip.year, slip.month)}`}
                      className="rounded-md px-2.5 py-1 text-sm font-medium text-brand-600 transition-colors hover:bg-brand-50"
                    >
                      View
                    </button>
                  </TD>
                </TR>
              ))
            ) : (
              <EmptyRow colSpan={5} loading={list.isLoading}>
                {list.error ? (
                  <>
                    Could not load the payslips: {list.error} <RetryButton onClick={list.reload} />
                  </>
                ) : (
                  "No salary records yet."
                )}
              </EmptyRow>
            )}
          </TBody>
        </TableWrapper>

        <Pagination
          currentPage={list.page}
          totalItems={list.total}
          itemsPerPage={PAGE_SIZE}
          onPageChange={list.setPage}
        />

        {selected && <PayslipPanel slip={selected} onClose={closePanel} />}
      </div>
    </Wrapper>
  );
}
