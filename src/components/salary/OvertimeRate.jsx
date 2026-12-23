import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import api from "../../api/axios";
import { errorMessage } from "../../store/TaskStore";
import Button from "../ui/Button";
import { TextField } from "../ui/Field";
import Skeleton from "../ui/Skeleton";
import { formatCurrency } from "./money";

/** The amount per overtime hour, one for everyone. */
export default function OvertimeRate() {
  const [saved, setSaved] = useState(null); // null until loaded
  const [rate, setRate] = useState("");
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    api
      .get("/payroll-settings")
      .then((res) => {
        if (!isCurrent) return;
        const { overtime_rate } = res.data.data;
        setSaved(Number(overtime_rate));
        setRate(String(overtime_rate));
        setError("");
      })
      .catch((err) => isCurrent && setError(errorMessage(err)));
    return () => {
      isCurrent = false;
    };
  }, [version]);

  const save = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await api.put("/payroll-settings", { overtime_rate: Number(rate) });
      setSaved(Number(rate));
      Swal.fire({ icon: "success", title: "Overtime rate saved", timer: 1500, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Could not save the overtime rate", text: errorMessage(err) });
    } finally {
      setIsSaving(false);
    }
  };

  if (error) {
    return (
      <p role="alert" className="surface p-5 text-sm text-ink-600">
        Could not load the overtime rate: {error}{" "}
        <button
          type="button"
          onClick={() => setVersion((value) => value + 1)}
          className="font-medium text-brand-600 hover:underline"
        >
          Try again
        </button>
      </p>
    );
  }

  return (
    <form onSubmit={save} className="surface flex flex-col gap-3 p-5 sm:flex-row sm:items-end">
      {saved === null ? (
        <Skeleton className="h-16 w-full sm:w-64" />
      ) : (
        <>
          <div className="sm:w-64">
            <TextField
              id="overtime-rate"
              label="Overtime rate per hour (IDR)"
              type="number"
              required
              min={0}
              step="0.01"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
            />
          </div>
          <Button type="submit" variant="secondary" loading={isSaving} disabled={Number(rate) === saved && rate !== ""}>
            Save rate
          </Button>
          <p className="text-sm text-ink-500 sm:ml-2 sm:pb-2">
            Now {formatCurrency(saved)}, for everyone. Existing payslips do not change.
          </p>
        </>
      )}
    </form>
  );
}
