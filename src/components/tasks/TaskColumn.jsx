import { useDroppable } from "@dnd-kit/core";
import TaskCard from "./TaskCard";

export default function TaskColumn({ status, title, tasks, canDrag, onOpen }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <section
      ref={setNodeRef}
      className={`flex-1 min-w-[240px] rounded-2xl p-3 ${isOver ? "bg-indigo-50" : "bg-slate-100"}`}
    >
      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
        {title} ({tasks.length})
      </h4>
      <div className="space-y-3 min-h-[120px]">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} draggable={canDrag(task)} onOpen={onOpen} />
        ))}
      </div>
    </section>
  );
}
