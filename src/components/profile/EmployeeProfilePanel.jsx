import { useCallback, useState } from "react";
import Swal from "sweetalert2";
import api from "../../api/axios";
import { errorMessage } from "../../store/TaskStore";
import { formatCurrency } from "../salary/money";
import Button from "../ui/Button";
import Checkbox from "../ui/Checkbox";
import { confirmDiscard } from "../ui/confirmDialog";
import { SelectField, TextField } from "../ui/Field";
import SidePanel from "../ui/SidePanel";
import ContactFields from "./ContactFields";
import ProfileError from "./ProfileError";
import { CONTRACT_TYPES, hasEnd, toForm, toPayload } from "./profileFields";
import ProfileSkeleton from "./ProfileSkeleton";
import useProfile from "./useProfile";

const TAX_STATUSES = ["TK/0", "TK/1", "TK/2", "TK/3", "K/0", "K/1", "K/2", "K/3"];

const BPJS = [
  { name: "bpjs_health", label: "BPJS Kesehatan" },
  { name: "bpjs_employment", label: "BPJS Ketenagakerjaan (JHT, JKK, JKM)" },
  { name: "bpjs_pension", label: "BPJS Jaminan Pensiun (JP)" },
];

const FIELDS = [
  "position",
  "join_date",
  "contract_type",
  "contract_end",
  "base_salary",
  "tax_status",
  ...BPJS.map(({ name }) => name),
  "phone",
  "emergency_name",
  "emergency_phone",
];

function ProfileForm({ userId, profile, isSaving, setIsSaving, setIsEdited, onSaved }) {
  const [saved] = useState(() => toForm(profile, FIELDS));
  const [form, setForm] = useState(saved);

  const change = (name, value) => {
    const next = { ...form, [name]: value };
    setForm(next);
    setIsEdited(FIELDS.some((key) => next[key] !== saved[key]));
  };

  const field = (name) => ({ value: form[name], onChange: (e) => change(name, e.target.value) });

  const save = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const data = toPayload(form);
      await api.put(`/profiles/${userId}`, {
        ...data,
        contract_end: hasEnd(form.contract_type) ? data.contract_end : null,
        base_salary: data.base_salary === null ? null : Number(data.base_salary),
        ...Object.fromEntries(BPJS.map(({ name }) => [name, form[name] === "true"])),
      });
      onSaved();
      Swal.fire({ icon: "success", title: "Details saved", timer: 1500, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Could not save the details", text: errorMessage(err) });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="space-y-4">
      <TextField id="profile-position" label="Position" maxLength={100} {...field("position")} />
      <TextField
        id="profile-join-date"
        label="Join date"
        type="date"
        hint="The attendance recap counts from this day on."
        {...field("join_date")}
      />
      <SelectField id="profile-contract-type" label="Contract type" {...field("contract_type")}>
        <option value="">Not set</option>
        {Object.entries(CONTRACT_TYPES).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </SelectField>
      {hasEnd(form.contract_type) && (
        <TextField
          id="profile-contract-end"
          label="Contract end"
          type="date"
          min={form.join_date || undefined}
          {...field("contract_end")}
        />
      )}
      <TextField
        id="profile-base-salary"
        label="Base salary per month (IDR)"
        type="number"
        min={0}
        step="0.01"
        hint={form.base_salary ? formatCurrency(form.base_salary) : "Used for the payslip draft."}
        {...field("base_salary")}
      />
      <SelectField
        id="profile-tax-status"
        label="Tax status (PTKP)"
        hint="K is married, with the number of dependants. The status on 1 January counts for the whole year."
        {...field("tax_status")}
      >
        <option value="">Not set</option>
        {TAX_STATUSES.map((status) => (
          <option key={status}>{status}</option>
        ))}
      </SelectField>
      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium text-ink-700">Takes part in</legend>
        {BPJS.map(({ name, label }) => (
          <Checkbox
            key={name}
            id={`profile-${name}`}
            label={label}
            checked={form[name] === "true"}
            onChange={(e) => change(name, String(e.target.checked))}
          />
        ))}
      </fieldset>
      <ContactFields field={field} />
      <Button type="submit" loading={isSaving} className="w-full">
        Save details
      </Button>
    </form>
  );
}

/** Profile of one employee, for an Admin. */
export default function EmployeeProfilePanel({ user, onClose }) {
  const { profile, error, retry } = useProfile(user.id);
  const [isSaving, setIsSaving] = useState(false);
  const [isEdited, setIsEdited] = useState(false);

  const close = useCallback(async () => {
    if (isSaving) return;
    if (isEdited && !(await confirmDiscard("Discard your changes?"))) return;
    onClose();
  }, [isSaving, isEdited, onClose]);

  return (
    <SidePanel onClose={close} title={`Details of ${user.username}`}>
      {error && <ProfileError error={error} onRetry={retry} />}
      {!error && !profile && <ProfileSkeleton />}
      {profile && (
        <ProfileForm
          userId={user.id}
          profile={profile}
          isSaving={isSaving}
          setIsSaving={setIsSaving}
          setIsEdited={setIsEdited}
          onSaved={onClose}
        />
      )}
    </SidePanel>
  );
}
