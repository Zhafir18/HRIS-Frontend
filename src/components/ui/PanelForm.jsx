import Button from "./Button";

/**
 * Form that fills a SidePanel. Its buttons stay in view at the bottom, with
 * `summary` (such as a total) above them.
 */
export default function PanelForm({
  onSubmit,
  onCancel,
  cancelLabel = "Cancel",
  submitLabel,
  submitVariant,
  canSubmit = true,
  isSaving,
  summary,
  children,
}) {
  const submit = (e) => {
    e.preventDefault();
    if (canSubmit) onSubmit();
  };

  return (
    // The margins keep a focused field above the bar at the bottom.
    <form
      onSubmit={submit}
      className="flex min-h-full flex-col [&_input]:scroll-mb-40 [&_select]:scroll-mb-40 [&_textarea]:scroll-mb-40"
    >
      <div className="flex-1 space-y-4">{children}</div>
      {/* Covers the padding of the panel. */}
      <div className="sticky -bottom-5 -mx-5 -mb-5 mt-5 space-y-3 border-t border-ink-200 bg-surface px-5 py-4">
        {summary}
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={onCancel} disabled={isSaving}>
            {cancelLabel}
          </Button>
          <Button type="submit" variant={submitVariant} loading={isSaving} disabled={!canSubmit} className="flex-1">
            {submitLabel}
          </Button>
        </div>
      </div>
    </form>
  );
}
