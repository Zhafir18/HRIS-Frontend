import { useCallback, useEffect, useState } from "react";
import { DndContext, DragOverlay, MouseSensor, TouchSensor, useSensor, useSensors } from "@dnd-kit/core";
import Swal from "sweetalert2";
import Wrapper from "../components/layouts/Wrapper";
import Button from "../components/ui/Button";
import TaskColumn from "../components/tasks/TaskColumn";
import { TaskCardBody } from "../components/tasks/TaskCard";
import TaskFormModal from "../components/tasks/TaskFormModal";
import TaskDetailModal from "../components/tasks/TaskDetailModal";
import useTaskStore, { STATUSES, errorMessage } from "../store/TaskStore";
import useUserStore from "../store/UserStore";
import api from "../api/axios";

const select = "px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm";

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
      .catch((err) => Swal.fire("Error", errorMessage(err), "error"));
  }, [isAdmin]);

  const canDrag = (task) =>
    board.isHead || (task.assignee?.id === user?.id && task.assigneeActive && task.status !== "done");

  const handleDragEnd = async ({ active, over }) => {
    setDragging(null);
    const task = board.tasks.find((t) => t.id === active.id);
    if (!task || !over || over.id === task.status) return;
    if (!board.isHead && over.id === "done") {
      Swal.fire("Not allowed", "Only the department head can mark a task done.", "info");
      return;
    }
    try {
      await moveTask(task.id, over.id);
    } catch (err) {
      Swal.fire("Error", errorMessage(err), "error");
    }
  };

  return (
    <Wrapper>
      <div className="space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <h3 className="text-xl font-bold text-slate-800">
            Tasks{board.department ? ` · ${board.department.name}` : ""}
          </h3>
          <div className="flex flex-wrap items-center gap-3">
            {isAdmin && (
              <select
                className={select}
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
              <select className={select} aria-label="Member" value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}>
                <option value="">All members</option>
                {board.members.map((m) => (
                  <option key={m.id} value={m.id}>{m.username}</option>
                ))}
              </select>
            )}
            {board.isHead && <Button onClick={() => setForm({ task: null })}>+ New Task</Button>}
          </div>
        </div>

        {error ? (
          <div role="alert" className="flex flex-wrap items-center gap-3 text-rose-600">
            <p>Could not load the board: {error}</p>
            <Button variant="secondary" onClick={reload}>Retry</Button>
          </div>
        ) : !board.department ? (
          <p className="text-slate-500">
            {loading || !user
              ? "Loading..."
              : isAdmin
                ? "Choose a department to see its board."
                : "You are not in a department yet. Please contact your admin."}
          </p>
        ) : (
          <>
            {!board.department.head_id && (
              <p className="text-amber-700 bg-amber-50 rounded-xl px-4 py-2 text-sm">
                This department has no head, so new tasks cannot be created.
              </p>
            )}
            <DndContext
              sensors={sensors}
              onDragStart={({ active }) => setDragging(board.tasks.find((t) => t.id === active.id))}
              onDragCancel={() => setDragging(null)}
              onDragEnd={handleDragEnd}
            >
              <div className="flex gap-4 overflow-x-auto pb-4 items-start">
                {STATUSES.map((s) => (
                  <TaskColumn
                    key={s.value}
                    status={s.value}
                    title={s.label}
                    tasks={board.tasks.filter((t) => t.status === s.value)}
                    canDrag={canDrag}
                    onOpen={(task) => setOpenId(task.id)}
                  />
                ))}
              </div>
              <DragOverlay>{dragging && <TaskCardBody task={dragging} />}</DragOverlay>
            </DndContext>
          </>
        )}

        {openId && (
          <TaskDetailModal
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
      </div>
    </Wrapper>
  );
}
