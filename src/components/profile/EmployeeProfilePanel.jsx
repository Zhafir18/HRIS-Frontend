import { useState } from "react";
import Swal from "sweetalert2";
import api from "../../api/axios";
import { errorMessage } from "../../store/TaskStore";
import { formatCurrency } from "../salary/money";
import Button from "../ui/Button";
import { SelectField, TextField } from "../ui/Field";
import SidePanel from "../ui/SidePanel";
import ContactFields from "./ContactFields";
import ProfileError from "./ProfileError";
import { CONTRACT_TYPES, hasEnd, toForm, toPayload } from "./profileFields";
import ProfileSkeleton from "./ProfileSkeleton";
import useProfile from "./useProfile";

const FIELDS = [
  "position",
  "join_date",
  "contract_type",
  "contract_end",
  "base_salary",
  "phone",
  "emergency_name",
  "emergency_phone",
];

function ProfileForm({ userId, profile, onSaved }) {
  const [form, setForm] = useState(() => toForm(profile, FIELDS));
  const [isSaving, setIsSaving] = useState(false);

  const field = (name) => ({
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  const save = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const data = toPayload(form);
      await api.put(`/profiles/${userId}`, {
        ...data,
        contract_end: hasEnd(form.contract_type) ? data.contract_end : null,
        base_salary: data.base_salary === null ? null : Number(data.base_salary),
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

  return (
    <SidePanel onClose={onClose} title={`Details of ${user.username}`}>
      {error && <ProfileError error={error} onRetry={retry} />}
      {!error && !profile && <ProfileSkeleton />}
      {profile && <ProfileForm userId={user.id} profile={profile} onSaved={onClose} />}
    </SidePanel>
  );
}
