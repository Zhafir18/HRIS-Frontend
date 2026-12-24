import { useState } from "react";
import Swal from "sweetalert2";
import api from "../api/axios";
import Wrapper from "../components/layouts/Wrapper";
import ContactFields from "../components/profile/ContactFields";
import ProfileError from "../components/profile/ProfileError";
import { CONTRACT_TYPES, hasEnd, toForm, toPayload } from "../components/profile/profileFields";
import ProfileSkeleton from "../components/profile/ProfileSkeleton";
import useProfile from "../components/profile/useProfile";
import { formatCurrency } from "../components/salary/money";
import Button from "../components/ui/Button";
import { CardHeader } from "../components/ui/Card";
import PageHeader from "../components/ui/PageHeader";
import { errorMessage, formatDate } from "../store/TaskStore";
import useUserStore from "../store/UserStore";

const OWN_FIELDS = ["phone", "emergency_name", "emergency_phone"];

function ContactForm({ profile }) {
  const [form, setForm] = useState(() => toForm(profile, OWN_FIELDS));
  const [isSaving, setIsSaving] = useState(false);

  const field = (name) => ({
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  const save = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await api.put("/profiles/me", toPayload(form));
      Swal.fire({ icon: "success", title: "Profile saved", timer: 1500, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Could not save the profile", text: errorMessage(err) });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="space-y-4">
      <ContactFields field={field} />
      <Button type="submit" loading={isSaving}>
        Save changes
      </Button>
    </form>
  );
}

function WorkDetails({ user, profile }) {
  const rows = [
    ["Username", user?.username],
    ["Email", user?.email],
    ["Position", profile.position],
    ["Join date", profile.join_date && formatDate(profile.join_date)],
    ["Contract", CONTRACT_TYPES[profile.contract_type]],
    hasEnd(profile.contract_type) && ["Contract end", profile.contract_end && formatDate(profile.contract_end)],
    ["Base salary", profile.base_salary != null && formatCurrency(profile.base_salary)],
  ].filter(Boolean);

  return (
    <dl className="space-y-3 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4">
          <dt className="shrink-0 text-ink-500">{label}</dt>
          <dd className="min-w-0 break-words text-right text-ink-900">{value || "Not set"}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function Profile() {
  const user = useUserStore((state) => state.user);
  const { profile, error, retry } = useProfile("me");

  const show = (content) => {
    if (error) return <ProfileError error={error} onRetry={retry} />;
    return profile ? content() : <ProfileSkeleton />;
  };

  return (
    <Wrapper>
      <div className="space-y-6">
        <PageHeader title="My profile" description="Only you and the Admins can see this page." />
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <section className="surface overflow-hidden">
            <CardHeader title="Work" description="Ask an Admin if something here is wrong." />
            <div className="p-5">{show(() => <WorkDetails user={user} profile={profile} />)}</div>
          </section>
          <section className="surface overflow-hidden">
            <CardHeader title="Contact" description="Who we can call, also in an emergency." />
            <div className="p-5">{show(() => <ContactForm profile={profile} />)}</div>
          </section>
        </div>
      </div>
    </Wrapper>
  );
}
