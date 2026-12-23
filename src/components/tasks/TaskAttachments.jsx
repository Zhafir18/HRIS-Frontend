import { useEffect, useRef, useState } from "react";
import Swal from "sweetalert2";
import Button from "../ui/Button";
import useTaskStore, { errorMessage } from "../../store/TaskStore";
import {
  ACCEPT,
  MAX_FILES,
  extensionOf,
  fileProblem,
  formatSize,
  readAsDataUrl,
  saveFile,
} from "./attachmentFile";

const uploadError = (err) => {
  // A proxy in front of the API answers 413 without a message of ours.
  if (err.response?.status === 413) return "too large for the server";
  return err.isAxiosError ? errorMessage(err) : err.message;
};

const fail = (title, text) => Swal.fire({ icon: "error", title, text });

function Attachment({ taskId, attachment, canDelete, onDeleting, onChanged }) {
  const { fetchAttachment, deleteAttachment } = useTaskStore();
  const { id, file_name: name } = attachment;
  const isImage = attachment.mime_type.startsWith("image/");
  const [preview, setPreview] = useState(null); // the downloaded image
  const [previewFailed, setPreviewFailed] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const controller = useRef(null);

  // Closing the panel aborts this file's preview and download, so neither can
  // finish over another task.
  useEffect(() => {
    const current = new AbortController();
    controller.current = current;
    if (isImage) {
      fetchAttachment(taskId, id, current.signal)
        .then((file) => !current.signal.aborted && setPreview(file))
        .catch(() => !current.signal.aborted && setPreviewFailed(true));
    }
    return () => current.abort();
  }, [fetchAttachment, taskId, id, isImage]);

  const download = async () => {
    const { signal } = controller.current;
    setDownloading(true);
    try {
      await saveFile(preview || (await fetchAttachment(taskId, id, signal)), signal);
    } catch (err) {
      if (!signal.aborted) fail("Could not download file", `${name}: ${errorMessage(err)}`);
    } finally {
      if (!signal.aborted) setDownloading(false);
    }
  };

  const remove = async () => {
    const result = await Swal.fire({
      title: "Delete this file?",
      text: name,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#e11d48",
      cancelButtonColor: "#565651",
      reverseButtons: true,
    });
    if (!result.isConfirmed) return;
    setDeleting(true);
    onDeleting(); // the focused delete button is about to go
    try {
      await deleteAttachment(taskId, id);
    } catch (err) {
      fail("Could not delete file", `${name}: ${errorMessage(err)}`);
    }
    // Also after a failure: the file may be gone or the permission changed.
    await onChanged();
    setDeleting(false);
  };

  const details = (
    <span className="block min-w-0 flex-1">
      <span className="block truncate font-medium text-ink-900" title={name}>{name}</span>
      <span className="block truncate text-xs text-ink-500">
        {downloading ? "Downloading…" : `${formatSize(attachment.size)} · ${attachment.uploaded_by?.username || "—"}`}
      </span>
    </span>
  );

  return (
    <li className={`relative overflow-hidden rounded-lg border border-ink-200 bg-surface transition-colors hover:border-ink-300 ${isImage ? "" : "col-span-2"} ${deleting ? "opacity-50" : ""}`}>
      <button
        type="button"
        onClick={download}
        disabled={downloading || deleting}
        aria-label={`Download ${name}`}
        className={`w-full rounded-lg text-left focus-visible:ring-inset focus-visible:ring-offset-0 ${isImage ? "block" : `flex items-center gap-3 p-2.5 ${canDelete ? "pr-12" : ""}`}`}
      >
        {isImage ? (
          <>
            <span className="grid aspect-[4/3] place-items-center overflow-hidden bg-ink-100 text-xs text-ink-500">
              {preview && !previewFailed ? (
                <img src={preview.data} alt="" className="h-full w-full object-cover" onError={() => setPreviewFailed(true)} />
              ) : previewFailed ? (
                "No preview"
              ) : (
                "Loading preview…"
              )}
            </span>
            <span className={`flex p-2.5 ${canDelete ? "pr-11" : ""}`}>{details}</span>
          </>
        ) : (
          <>
            <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-ink-100 text-[11px] font-semibold uppercase text-ink-600">
              {extensionOf(name)}
            </span>
            {details}
          </>
        )}
      </button>
      {canDelete && (
        <button
          type="button"
          onClick={remove}
          disabled={deleting}
          aria-label={`Delete ${name}`}
          className="absolute bottom-3 right-2 rounded-md p-2 text-ink-500 transition-colors hover:bg-rose-50 hover:text-rose-600"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M10 11v6m4-6v6M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12M9 7V4h6v3" />
          </svg>
        </button>
      )}
    </li>
  );
}

export default function TaskAttachments({ task, isHead, canUpload, userId, onChanged }) {
  const uploadAttachment = useTaskStore((s) => s.uploadAttachment);
  const [progress, setProgress] = useState("");
  const [problems, setProblems] = useState([]);
  const input = useRef(null);
  const heading = useRef(null);
  const files = task.attachments || [];
  const left = MAX_FILES - files.length;

  const upload = async (e) => {
    const chosen = Array.from(e.target.files);
    e.target.value = ""; // so the same file can be chosen again
    if (!chosen.length) return;
    if (chosen.length > left) {
      setProblems([`You chose ${chosen.length} files, but this task has room for ${left} more.`]);
      return;
    }
    const rejected = chosen.filter(fileProblem);
    const accepted = chosen.filter((file) => !fileProblem(file));
    setProblems(rejected.map((file) => `${file.name}: ${fileProblem(file)}.`));
    if (!accepted.length) return;

    // Keeps going if the panel closes; every file belongs to the task it was chosen for.
    const failures = [];
    for (const [index, file] of accepted.entries()) {
      setProgress(accepted.length > 1 ? `Uploading ${index + 1} of ${accepted.length}…` : "Uploading…");
      try {
        await uploadAttachment(task.id, file.name, await readAsDataUrl(file));
      } catch (err) {
        failures.push(`${file.name}: ${uploadError(err)}`);
      }
    }
    if (failures.length) fail(`Could not upload to "${task.title}"`, failures.join("; "));
    // Also after a failure: the limit or the permission may have changed.
    await onChanged();
    setProgress("");
  };

  return (
    <section aria-labelledby="task-proof" className="space-y-3 border-t border-ink-200 pt-4">
      <div className="flex min-h-9 items-center justify-between gap-3">
        <h3 ref={heading} id="task-proof" tabIndex={-1} className="rounded font-semibold text-ink-900">
          Proof <span className="ml-1 text-xs font-medium tabular-nums text-ink-500">{files.length} of {MAX_FILES}</span>
        </h3>
        {canUpload && (
          <>
            <input ref={input} type="file" multiple accept={ACCEPT} onChange={upload} className="hidden" aria-label="Add files" />
            <Button variant="secondary" loading={!!progress} disabled={left <= 0} onClick={() => input.current.click()}>
              Add files
            </Button>
          </>
        )}
      </div>

      {files.length > 0 ? (
        <ul className="grid grid-flow-row-dense grid-cols-2 gap-2.5">
          {files.map((file) => (
            <Attachment
              key={file.id}
              taskId={task.id}
              attachment={file}
              canDelete={isHead || (canUpload && file.uploaded_by?.id === userId)}
              onDeleting={() => heading.current?.focus()}
              onChanged={onChanged}
            />
          ))}
        </ul>
      ) : (
        <p className="text-ink-500">No files yet.</p>
      )}

      {problems.length > 0 && (
        <ul role="alert" className="space-y-1 break-words text-rose-600">
          {problems.map((problem, index) => <li key={index}>{problem}</li>)}
        </ul>
      )}
      {canUpload && (
        <p role="status" className="text-xs text-ink-500">
          {progress ||
            (left > 0
              ? "JPG, PNG, WEBP, PDF, Word or Excel. Up to 3 MB each."
              : "This task has the most files it can hold. Delete one to add another.")}
        </p>
      )}
    </section>
  );
}
