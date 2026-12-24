import { useState } from "react";
import { TextareaField } from "../ui/Field";
import FormPanel from "../ui/FormPanel";
import useDecide from "./useDecide";

/**
 * Side panel to decide a request. rows: [label, text] pairs. With one action its
 * button is next to Cancel; with two, the first takes the place of Cancel.
 * onSettled runs after the decision, and when the request turned out to be decided
 * or cancelled already. It should close the panel and reload the list.
 */
export default function DecisionPanel({
  kind,
  request,
  actions,
  title,
  rows,
  hint,
  notePlaceholder,
  onClose,
  onSettled,
}) {
  const [note, setNote] = useState("");
  const { decide, saving } = useDecide({ kind, request, onSettled });
  const [other, main] = actions.length > 1 ? actions : [undefined, ...actions];

  return (
    <FormPanel
      title={title}
      description="The employee will be notified of your decision."
      values={note}
      onClose={onClose}
      onSubmit={() => decide(main, note)}
      isSaving={saving !== null}
      submitLabel={main.label}
      submitVariant={main.variant}
      otherAction={
        other && {
          label: other.label,
          variant: other.variant,
          isSaving: saving === other.status,
          onClick: () => decide(other, note),
        }
      }
    >
      <dl className="space-y-1.5 rounded-lg bg-ink-50 p-3 text-sm">
        {rows.map(([label, text]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="shrink-0 text-ink-500">{label}</dt>
            <dd className="min-w-0 break-words text-right text-ink-900">{text}</dd>
          </div>
        ))}
      </dl>

      {hint && <p className="text-sm text-ink-600">{hint}</p>}

      <TextareaField
        id="review-note"
        label="Note to employee (optional)"
        rows={3}
        maxLength={500}
        placeholder={notePlaceholder}
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
    </FormPanel>
  );
}
