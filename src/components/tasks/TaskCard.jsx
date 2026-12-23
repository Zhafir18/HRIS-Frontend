import { useDraggable } from "@dnd-kit/core";

const PRIORITY = {
  low: "bg-slate-100 text-slate-600",
  medium: "bg-amber-50 text-amber-700",
  high: "bg-rose-50 text-rose-700",
};

export function TaskCardBody({ task }) {
  const overdue =
    task.due_date && task.status !== "done" && task.due_date < new Date().toLocaleDateString("en-CA");

  return (
    <div className={`bg-white rounded-xl border p-3 shadow-sm text-left ${overdue ? "border-rose-400" : "border-slate-200"}`}>
      <p className="font-semibold text-sm text-slate-800 break-words">{task.title}</p>
      <div className="flex flex-wrap items-center gap-2 mt-2 text-xs">
        <span className={`px-2 py-0.5 rounded-md font-bold capitalize ${PRIORITY[task.priority]}`}>{task.priority}</span>
        {task.due_date && (
          <span className={overdue ? "text-rose-600 font-bold" : "text-slate-500"}>
            {overdue ? "Overdue " : "Due "}{task.due_date}
          </span>
        )}
      </div>
      <p className="mt-2 text-xs text-slate-500">
        {task.assignee?.username}
        {!task.assigneeActive && <span className="text-rose-600 font-bold"> · needs reassignment</span>}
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
      onClick={() => onOpen(task)}
      onKeyDown={(e) => e.key === "Enter" && onOpen(task)}
      className={`${draggable ? "cursor-grab" : "cursor-pointer"} ${isDragging ? "opacity-40" : ""}`}
    >
      <TaskCardBody task={task} />
    </div>
  );
}
