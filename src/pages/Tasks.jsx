import { useCallback, useEffect, useState } from "react";
import { DndContext, DragOverlay, MouseSensor, TouchSensor, useSensor, useSensors } from "@dnd-kit/core";
import Swal from "sweetalert2";
import Wrapper from "../components/layouts/Wrapper";
import Button from "../components/ui/Button";
import PageHeader from "../components/ui/PageHeader";
import TaskColumn from "../components/tasks/TaskColumn";
import BoardSkeleton from "../components/tasks/BoardSkeleton";
import { TaskCardBody } from "../components/tasks/TaskCard";
import TaskFormModal from "../components/tasks/TaskFormModal";
import TaskDetailPanel from "../components/tasks/TaskDetailPanel";
import useTaskStore, { STATUSES, errorMessage } from "../store/TaskStore";
import useUserStore from "../store/UserStore";
import api from "../api/axios";

const selectClass =
  "h-9 max-w-full rounded-lg border border-ink-200 bg-surface px-2.5 text-sm text-ink-700 transition-colors hover:border-ink-300 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15";

export default function Tasks() {
  const user = useUserStore((s) => s.user);
  const { board, loading, error, fetchBoard, refreshBoard, clearBoard, moveTask } = useTaskStore();
  const isAdmin = user?.role?.name === "Admin";

  const [departments, setDepartments] = useState([]);
  const [departmentId, setDepartmentId] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [openId, setOpenId] = useState(null);
  const [form, setForm] = useState(null); // null = tertutup, { task } = terbuka
  const [dragging, setDragging] = useState(null);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } }),
  );

  // The store outlives the page, so drop the board on leave (and on a change of account).
  useEffect(() => clearBoard, [clearBoard]);

  useEffect(() => {
    if (!user) return;
    const params = {};
    if (departmentId) params.departmentId = departmentId;
    if (assigneeId) params.assigneeId = assigneeId;
    fetchBoard(params).catch(() => {}); // shown from the store's error state
  }, [user, fetchBoard, departmentId, assigneeId]);

  // Uses the store's current filters: a save can finish after they have changed.
  const reload = useCallback(() => refreshBoard().catch(() => {}), [refreshBoard]);

  useEffect(() => {
    if (!isAdmin) return;
    api.get("/departments")
      .then((res) => setDepartments(res.data.data || []))
      .catch((err) =>
        Swal.fire({ icon: "error", title: "Could not load departments", text: errorMessage(err) }),
      );
  }, [isAdmin]);

  const canDrag = (task) =>
    board.isHead || (task.assignee?.id === user?.id && task.assigneeActive && task.status !== "done");

  const handleDragEnd = async ({ active, over }) => {
    setDragging(null);
    const task = board.tasks.find((t) => t.id === active.id);
    if (!task || !over || over.id === task.status) return;
    if (!board.isHead && over.id === "done") {
      Swal.fire({
        icon: "info",
        title: "Not allowed",
        text: "Only the department head can mark a task done.",
      });
      return;
    }
    try {
      await moveTask(task.id, over.id);
    } catch (err) {
      Swal.fire({ icon: "error", title: "Could not move task", text: errorMessage(err) });
    }
  };

  return (
    <Wrapper>
      <div className="space-y-6">
        <PageHeader
          title="Tasks"
          description={board.department ? `${board.department.name} department board.` : "Track your department's work."}
        >
          {isAdmin && (
            <select
              className={selectClass}
              aria-label="Department"
              value={departmentId}
              onChange={(e) => {
                setDepartmentId(e.target.value);
                setAssigneeId("");
                setOpenId(null);
                setForm(null);
              }}
            >
              <option value="">My department</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          )}
          {board.department && (
            <select className={selectClass} aria-label="Member" value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}>
              <option value="">All members</option>
              {board.members.map((m) => (
                <option key={m.id} value={m.id}>{m.username}</option>
              ))}
            </select>
          )}
          {board.isHead && <Button onClick={() => setForm({ task: null })}>New task</Button>}
        </PageHeader>

        {error ? (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <p>Could not load the board: {error}</p>
            <Button variant="secondary" onClick={reload}>Retry</Button>
          </div>
        ) : !board.department && (loading || !user) ? (
          <BoardSkeleton />
        ) : !board.department ? (
          <p className="surface px-5 py-12 text-center text-sm text-ink-500">
            {isAdmin
              ? "Choose a department to see its board."
              : "You are not in a department yet. Please contact your admin."}
          </p>
        ) : (
          <>
            {!board.department.head_id && (
              <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
                This department has no head, so new tasks cannot be created.
              </p>
            )}
            {/* Pembungkus agar DragOverlay (position: fixed) tidak terkena margin space-y. */}
            <div>
              <DndContext
                sensors={sensors}
                onDragStart={({ active }) => setDragging(board.tasks.find((t) => t.id === active.id))}
                onDragCancel={() => setDragging(null)}
                onDragEnd={handleDragEnd}
              >
                <div className="flex items-start gap-4 overflow-x-auto pb-4">
                  {STATUSES.map((s) => (
                    <TaskColumn
                      key={s.value}
                      status={s.value}
                      title={s.label}
                      tasks={board.tasks.filter((t) => t.status === s.value)}
                      canDrag={canDrag}
                      onOpen={(task) => !form && setOpenId(task.id)}
                    />
                  ))}
                </div>
                <DragOverlay>{dragging && <TaskCardBody task={dragging} />}</DragOverlay>
              </DndContext>
            </div>
          </>
        )}
      </div>

      {openId && (
        <TaskDetailPanel
          key={openId}
          taskId={openId}
          isHead={board.isHead}
          userId={user?.id}
          onClose={() => setOpenId((current) => (current === openId ? null : current))}
          onChanged={reload}
          onEdit={(task) => {
            setOpenId(null);
            setForm({ task });
          }}
        />
      )}
      {form && board.isHead && (
        <TaskFormModal
          task={form.task}
          members={board.members}
          onClose={() => setForm((current) => (current === form ? null : current))}
          onSaved={() => {
            setForm((current) => (current === form ? null : current));
            reload();
          }}
        />
      )}
    </Wrapper>
  );
}
