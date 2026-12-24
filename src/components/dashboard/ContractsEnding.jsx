import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import { formatDate } from "../../store/TaskStore";
import { contractTimeLeft } from "../profile/contract";

const MAX_SHOWN = 5;

/** Notice for an Admin; hidden when no contract ends soon. */
export default function ContractsEnding() {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    let isCurrent = true;
    api
      .get("/profiles/contracts-ending")
      .then((res) => isCurrent && setRows(res.data.data || []))
      .catch(() => {}); // the rest of the dashboard still works without it
    return () => {
      isCurrent = false;
    };
  }, []);

  if (rows.length === 0) return null;

  return (
    <section className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
      <h2 className="font-semibold">Contracts ending soon</h2>
      <ul className="mt-1 space-y-0.5">
        {rows.slice(0, MAX_SHOWN).map(({ user, contract_end }) => (
          <li key={user.id} className="break-words">
            {user.username}: {contractTimeLeft(contract_end)} ({formatDate(contract_end)})
          </li>
        ))}
      </ul>
      {rows.length > MAX_SHOWN && <p className="mt-0.5">And {rows.length - MAX_SHOWN} more.</p>}
      <Link to="/admin/users?contract=attention" className="mt-1 inline-block font-medium underline">
        Go to Employees
      </Link>
    </section>
  );
}
