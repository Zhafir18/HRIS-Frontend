import { useState } from "react";
import { confirmDiscard } from "./confirmDialog";
import PanelForm from "./PanelForm";
import SidePanel from "./SidePanel";

/**
 * Side panel with one form; render it only while it is open. When `values`
 * differ from what they were on opening, closing asks first. While isSaving it
 * cannot be closed. The other props are those of PanelForm.
 */
export default function FormPanel({ title, description, isWide, values, onClose, isSaving, ...form }) {
  const current = JSON.stringify(values);
  const [initial] = useState(current);

  const close = async () => {
    if (isSaving) return;
    if (current !== initial && !(await confirmDiscard())) return;
    onClose();
  };

  return (
    <SidePanel onClose={close} title={title} description={description} isWide={isWide}>
      <PanelForm {...form} isSaving={isSaving} onCancel={close} />
    </SidePanel>
  );
}
