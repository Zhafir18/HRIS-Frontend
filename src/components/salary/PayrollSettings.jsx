import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import api from "../../api/axios";
import { errorMessage } from "../../store/TaskStore";
import Button from "../ui/Button";
import { TextField } from "../ui/Field";
import RetryButton from "../ui/RetryButton";
import Skeleton from "../ui/Skeleton";
import { formatCurrency } from "./money";

const FIELDS = [
  { name: "overtime_rate", label: "Overtime per hour (IDR)" },
  { name: "health_wage_cap", label: "BPJS Kesehatan wage cap (IDR)" },
  { name: "pension_wage_cap", label: "BPJS JP wage cap (IDR)", note: "Changes every March." },
  { name: "jkk_rate", label: "JKK rate (%)", max: 10, note: "By the risk class of the company." },
];

const toForm = (settings) => Object.fromEntries(FIELDS.map(({ name }) => [name, String(settings[name])]));

/** Amounts used for new payslips, the same for everyone. */
export default function PayrollSettings() {
  const [saved, setSaved] = useState(null); // null until loaded
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    api
      .get("/payroll-settings")
      .then((res) => {
        if (!isCurrent) return;
        const values = toForm(res.data.data);
        setSaved(values);
        setForm(values);
        setError("");
      })
      .catch((err) => isCurrent && setError(errorMessage(err)));
    return () => {
      isCurrent = false;
    };
  }, [version]);

  const retry = () => {
    setError("");
    setVersion(version + 1);
  };

  const save = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const changes = Object.fromEntries(FIELDS.map(({ name }) => [name, Number(form[name])]));
      const res = await api.put("/payroll-settings", changes);
      const values = toForm(res.data.data);
      setSaved(values);
      setForm(values);
      Swal.fire({ icon: "success", title: "Payroll settings saved", timer: 1500, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Could not save the payroll settings", text: errorMessage(err) });
    } finally {
      setIsSaving(false);
    }
  };

  if (error) {
    return (
      <p role="alert" className="surface p-5 text-sm text-ink-600">
        Could not load the payroll settings: {error} <RetryButton onClick={retry} />
      </p>
    );
  }

  const isChanged = form && FIELDS.some(({ name }) => form[name] !== saved[name]);
  const hintOf = ({ name, note }) =>
    [name !== "jkk_rate" && form[name] && formatCurrency(form[name]), note].filter(Boolean).join(". ") || undefined;

  return (
    <form onSubmit={save} aria-label="Payroll settings" className="surface space-y-4 p-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {FIELDS.map((field) =>
          form ? (
            <TextField
              key={field.name}
              id={field.name}
              label={field.label}
              type="number"
              required
              min={0}
              max={field.max}
              step="0.01"
              hint={hintOf(field)}
              value={form[field.name]}
              onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
            />
          ) : (
            <Skeleton key={field.name} className="h-16 w-full" />
          ),
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant="secondary" loading={isSaving} disabled={!isChanged}>
          Save settings
        </Button>
        <p className="text-sm text-ink-500">For everyone. Existing payslips do not change.</p>
      </div>
    </form>
  );
}
