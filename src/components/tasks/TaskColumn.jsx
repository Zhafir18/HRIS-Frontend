import { useDroppable } from "@dnd-kit/core";
import TaskCard from "./TaskCard";

export default function TaskColumn({ status, title, tasks, canDrag, onOpen }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <section
      ref={setNodeRef}
      className={`min-w-[240px] flex-1 rounded-xl border p-3 transition-colors ${isOver ? "border-brand-300 bg-brand-50" : "border-ink-200 bg-ink-100"}`}
    >
      <h2 className="mb-3 flex items-center justify-between px-1 text-sm font-semibold text-ink-900">
        {title}
        <span className="text-xs font-medium tabular-nums text-ink-500">{tasks.length}</span>
      </h2>
      <div className="min-h-[120px] space-y-2">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} draggable={canDrag(task)} onOpen={onOpen} />
        ))}
      </div>
    </section>
  );
}
