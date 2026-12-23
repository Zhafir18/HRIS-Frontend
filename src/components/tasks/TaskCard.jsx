import { useDraggable } from "@dnd-kit/core";
import Badge from "../ui/Badge";
import { formatDate } from "../../store/TaskStore";

const PRIORITY_TONES = { low: "neutral", medium: "warning", high: "danger" };

export function TaskCardBody({ task }) {
  const overdue =
    task.due_date && task.status !== "done" && task.due_date < new Date().toLocaleDateString("en-CA");

  return (
    <div className={`rounded-lg border bg-surface p-3 text-left shadow-card transition-colors ${overdue ? "border-rose-300 hover:border-rose-400" : "border-ink-200 hover:border-ink-300"}`}>
      <p className="break-words text-sm font-medium text-ink-900">{task.title}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
        <Badge tone={PRIORITY_TONES[task.priority]} className="capitalize">{task.priority}</Badge>
        {task.due_date && (
          <span className={overdue ? "font-medium text-rose-600" : "text-ink-500"}>
            {overdue ? "Overdue " : "Due "}{formatDate(task.due_date)}
          </span>
        )}
      </div>
      <p className="mt-2 text-xs text-ink-500">
        {task.assignee?.username}
        {!task.assigneeActive && <span className="font-medium text-rose-600"> · needs reassignment</span>}
      </p>
    </div>
  );
}

export default function TaskCard({ task, draggable, onOpen }) {
  const { setNodeRef, attributes, listeners, isDragging } = useDraggable({
    id: task.id,
    disabled: !draggable,
  });

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      aria-disabled={false}
      data-task-id={task.id}
      onClick={() => onOpen(task)}
      onKeyDown={(e) => e.key === "Enter" && onOpen(task)}
      className={`rounded-lg ${draggable ? "cursor-grab" : "cursor-pointer"} ${isDragging ? "opacity-40" : ""}`}
    >
      <TaskCardBody task={task} />
    </div>
  );
}
