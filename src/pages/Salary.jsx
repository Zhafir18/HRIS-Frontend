import { useEffect, useState } from "react";
import useSalaryStore from "../store/SalaryStore";
import useUserStore from "../store/UserStore";
import Wrapper from "../components/layouts/Wrapper";
import Pagination from "../components/ui/Pagination";
import PageHeader from "../components/ui/PageHeader";
import { StatusBadge } from "../components/ui/Badge";
import { TableWrapper, THead, TH, TBody, TR, TD, EmptyRow } from "../components/ui/Table";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const formatCurrency = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);

export default function Salary() {
  const { salaries, fetchSalaries, loading } = useSalaryStore();
  const user = useUserStore((state) => state.user);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  useEffect(() => {
    if (user) {
      fetchSalaries(currentPage, itemsPerPage);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, currentPage]);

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
            <TH className="text-right">Payment date</TH>
          </THead>
          <TBody>
            {salaries.items.length > 0 ? (
              salaries.items.map((salary) => (
                <TR key={salary.id}>
                  <TD className="font-medium text-ink-900">
                    {MONTHS[salary.month - 1]} {salary.year}
                  </TD>
                  <TD className="text-right font-medium tabular-nums text-ink-900">
                    {formatCurrency(salary.amount)}
                  </TD>
                  <TD>
                    <StatusBadge status={salary.status} />
                  </TD>
                  <TD className="text-right text-ink-500">
                    {salary.status === "PAID"
                      ? new Date(salary.updated_at).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "—"}
                  </TD>
                </TR>
              ))
            ) : (
              <EmptyRow colSpan={4}>
                {loading ? "Loading…" : "No salary records yet."}
              </EmptyRow>
            )}
          </TBody>
        </TableWrapper>

        <Pagination
          currentPage={currentPage}
          totalItems={salaries.total}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>
    </Wrapper>
  );
}
