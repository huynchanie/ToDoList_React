import { useMemo, useState, useEffect } from "react";
import TaskModal from "./TaskModal";
import "../assets/styles/dashboard.css";
import "../assets/styles/celebration.css";

import {
  DndContext,
  DragOverlay,
  closestCorners,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  useDroppable,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

/* ================== helpers ================== */
function formatFullDate(date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "2-digit",
    year: "numeric",
  }).format(new Date(date));
}

/* ================== constants ================== */
const COLUMNS = [
  { id: "toStart", label: "To Start" },
  { id: "inProgress", label: "In Progress" },
  { id: "done", label: "Done" },
];

const STORAGE_KEY = "tasksData_v1";

/* ========= Toast mini (inline styles) ========= */
function Toast({ open, title, message, onClose }) {
  if (!open) return null;

  const wrap = {
    position: "fixed",
    left: "50%",
    bottom: 24,
    transform: "translateX(-50%)",
    zIndex: 1000,
  };
  const card = {
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: 10,
    minWidth: 340,
    maxWidth: 520,
    boxShadow: "0 8px 20px rgba(16,24,40,.12)",
    padding: "12px 12px 12px 16px",
    display: "flex",
    alignItems: "center",
    gap: 12,
    animation: "toastFade .22s ease-out",
  };
  const titleS = { color: "#16a34a", fontWeight: 700, fontSize: 14, marginBottom: 4 };
  const msgS = { color: "#334155", fontSize: 13, lineHeight: 1.45 };
  const btn = {
    marginLeft: "auto",
    border: "1px solid #e5e7eb",
    background: "#fff",
    borderRadius: 8,
    padding: "6px 12px",
    cursor: "pointer",
  };

  return (
    <div style={wrap}>
      <style>
        {`@keyframes toastFade{
          from{ transform: translate(-50%,10px); opacity: 0;}
          to{ transform: translate(-50%,0);   opacity: 1;}
        }`}
      </style>
      <div style={card}>
        <div>
          <div style={titleS}>{title}</div>
          {message && <div style={msgS}>{message}</div>}
        </div>
        <button style={btn} onClick={onClose}>Close</button>
      </div>
    </div>
  );
}

/* ========= Celebration modal (pháo hoa emoji) ========= */
function Celebration({ open, onClose }) {
  if (!open) return null;

  const EMOJIS = ["🎉", "✨", "🎊", "⭐️", "💫", "🎈"];
  const items = Array.from({ length: 36 }).map((_, i) => {
    const emoji = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
    const hue = Math.floor(Math.random() * 360);
    const delay = (i * 0.06).toFixed(2);
    const distX = (Math.random() * 480 - 240).toFixed(0);   // -240..240
    const distY = (-260 - Math.random() * 160).toFixed(0);  // -260..-420
    const dur = (1.1 + Math.random() * 0.9).toFixed(2);     // 1.1..2.0s
    const size = (20 + Math.random() * 12).toFixed(0);      // 20..32px
    const spin = Math.random() > 0.5 ? "spinL" : "spinR";
    return { i, emoji, hue, delay, distX, distY, dur, size, spin };
  });

  return (
    <div className="celebration-overlay">
      <div className="fireworks">
        {items.map(({ i, emoji, hue, delay, distX, distY, dur, size, spin }) => (
          <span
            key={i}
            data-emoji={emoji}
            style={{
              "--hue": hue,
              "--delay": `${delay}s`,
              "--x": `${distX}px`,
              "--y": `${distY}px`,
              "--dur": `${dur}s`,
              "--fs": `${size}px`,
              "--spin": spin,
            }}
          />
        ))}
      </div>

      <div className="celebration-card">
        <div className="celebration-emoji">🎉</div>
        <h3 className="celebration-title">
          Congratulations! You have completed all the work for today.
        </h3>
        <p className="celebration-subtitle">Take a break and relax, you deserve it!</p>
        <div className="celebration-actions">
          <button className="celebration-btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

/* ================== subcomponents ================== */
function Column({ columnId, children }) {
  const { setNodeRef } = useDroppable({ id: columnId });
  return (
    <div ref={setNodeRef} className="column-content" data-col={columnId}>
      {children}
    </div>
  );
}

function SortableTask({ task, droppedId }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({
      id: task.id,
      disabled: task.status === "done", // khóa kéo nếu đã Done
    });

  const style = {
    transform: transform ? CSS.Transform.toString(transform) : undefined,
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`task-card ${task.type?.toLowerCase()}-card ${
        isDragging ? "dragging" : ""
      } ${droppedId === task.id ? "dropped" : ""}`}
    >
      <div className="task-card-header">
        {task.type && (
          <span className={`task-tag ${task.type.toLowerCase()}`}>{task.type}</span>
        )}
      </div>

      <div className="task-title">{task.name}</div>

      <div className="task-date-row">
        <svg
          className="task-date-icon"
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
          <line x1="16" y1="2" x2="16" y2="6"></line>
          <line x1="8" y1="2" x2="8" y2="6"></line>
          <line x1="3" y1="10" x2="21" y2="10"></line>
        </svg>
        <span className="task-date-text">{formatFullDate(task.date)}</span>
      </div>
    </div>
  );
}

/* ================== main ================== */
export default function Dashboard() {
  const [isFormOpen, setIsFormOpen] = useState(false);

  const [activeId, setActiveId] = useState(null);
  const [droppedId, setDroppedId] = useState(null);

  const [toast, setToast] = useState({ open: false, title: "", message: "" });
  const [celebrate, setCelebrate] = useState(false);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 4 } })
  );

  /* ====== Load tasks từ Local Storage khi mount ====== */
  const [tasks, setTasks] = useState(() => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Chuẩn hoá dữ liệu cũ (nếu có)
    return parsed.map((t) => ({
      id: String(t.id ?? Date.now() + Math.random()),
      name: t.name ?? "",
      type: t.type ?? "Design",
      status: ["toStart", "inProgress", "done"].includes(t.status)
        ? t.status
        : "toStart",
      date: t.date ?? new Date().toISOString(),
    }));
  } catch {
    return [];
  }
});
  /* ====== Save tasks vào Local Storage khi thay đổi ====== */
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
      console.warn("Failed to save tasks to localStorage:", e);
    }
  }, [tasks]);

  /* ====== Auto show celebration khi tất cả đều Done ====== */
  useEffect(() => {
    if (tasks.length > 0 && tasks.every((t) => t.status === "done")) {
      setCelebrate(true);
    }
  }, [tasks]);

  /* ====== Auto close celebration sau 30s ====== */
  useEffect(() => {
    if (celebrate) {
      const timer = setTimeout(() => setCelebrate(false), 30000);
      return () => clearTimeout(timer);
    }
  }, [celebrate]);

  const tasksByColumn = useMemo(() => {
    const map = Object.fromEntries(COLUMNS.map((c) => [c.id, []]));
    for (const t of tasks) map[t.status].push(t);
    return map;
  }, [tasks]);

  const activeTask = activeId ? tasks.find((t) => t.id === activeId) : null;

  const handleSaveTask = (task) => {
    const newTask = {
      ...task,
      id: Date.now().toString(),
      status: "toStart",            // mặc định vào To Start
      type: task.type || "Design",
      date: new Date().toISOString(),
    };
    setTasks((prev) => [newTask, ...prev]);
    setIsFormOpen(false);
  };

  const findContainer = (id) => {
    if (COLUMNS.some((c) => c.id === id)) return id;
    const t = tasks.find((x) => x.id === id);
    return t ? t.status : undefined;
  };

  const onDragStart = ({ active }) => setActiveId(active.id);

  const onDragOver = ({ active, over }) => {
    if (!over) return;
    const activeCol = findContainer(active.id);
    const overCol = findContainer(over.id);
    // chặn rời khỏi Done
    if (activeCol === "done" && overCol !== "done") return;
    if (!activeCol || !overCol || activeCol === overCol) return;

    setTasks((prev) => {
      const i = prev.findIndex((t) => t.id === active.id);
      const copy = [...prev];
      copy[i] = { ...copy[i], status: overCol };
      return copy;
    });
  };

  const onDragEnd = ({ active, over }) => {
    setActiveId(null);
    if (!over) return;

    const originCol = findContainer(active.id);
    const destCol = findContainer(over.id);
    // chặn rời khỏi Done
    if (originCol === "done" && destCol !== "done") return;
    if (!originCol || !destCol) return;

    const destList = tasks.filter((t) => t.status === destCol);
    let overIndexInDest;
    if (COLUMNS.some((c) => c.id === over.id)) {
      overIndexInDest = destList.length;
    } else {
      overIndexInDest = destList.findIndex((t) => t.id === over.id);
      if (overIndexInDest === -1) overIndexInDest = destList.length;
    }

    setTasks((prev) => {
      let next = prev.map((t) =>
        t.id === active.id ? { ...t, status: destCol } : t
      );

      const inDest = next.filter((t) => t.status === destCol);
      const ids = inDest.map((t) => t.id);
      const from = ids.indexOf(active.id);
      const to = overIndexInDest;
      const reordered = arrayMove(inDest, from, to);

      const others = next.filter((t) => t.status !== destCol);
      return [...others, ...reordered];
    });

    setDroppedId(active.id);
    setTimeout(() => setDroppedId(null), 500);

    const movedTask = tasks.find((t) => t.id === active.id);
    const destLabel = (COLUMNS.find((c) => c.id === destCol) || {}).label || destCol;
    setToast({
      open: true,
      title: "Change saved successfully",
      message: `Moved task: "${movedTask?.name ?? "Task"}" to ${destLabel}.`,
    });
    setTimeout(() => setToast((t) => ({ ...t, open: false })), 2500);
  };



  return (
    <div className="dashboard-container">
      <div className="dashboard-inner">
        <div className="dashboard-header">
          <h1 className="dashboard-title">Dashboard</h1>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => setIsFormOpen(true)} className="create-task-btn">
              + Create Task
            </button>
           
          </div>
        </div>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={onDragStart}
          onDragOver={onDragOver}
          onDragEnd={onDragEnd}
        >
          <div className="kanban-board">
            {COLUMNS.map(({ id, label }) => (
              <div className="kanban-column" key={id}>
                <h2 className="column-title">{label}</h2>

                <SortableContext
                  id={id}
                  items={tasksByColumn[id].map((t) => t.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <Column columnId={id}>
                    {tasksByColumn[id].map((task) => (
                      <SortableTask
                        key={task.id}
                        task={task}
                        droppedId={droppedId}
                      />
                    ))}
                  </Column>
                </SortableContext>
              </div>
            ))}
          </div>

          {/* Overlay khi đang kéo */}
          <DragOverlay>
            {activeTask ? (
              <div className={`task-card ${activeTask.type?.toLowerCase()}-card`}>
                <div className="task-card-header">
                  <span className={`task-tag ${activeTask.type.toLowerCase()}`}>
                    {activeTask.type}
                  </span>
                </div>
                <div className="task-title">{activeTask.name}</div>
                <div className="task-date-row">
                  <svg
                    className="task-date-icon"
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                  </svg>
                  <span className="task-date-text">
                    {formatFullDate(activeTask.date)}
                  </span>
                </div>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      {isFormOpen && (
        <TaskModal
          onClose={() => setIsFormOpen(false)}
          onSave={handleSaveTask}
        />
      )}

      {/* Toast dưới màn hình */}
      <Toast
        open={toast.open}
        title={toast.title}
        message={toast.message}
        onClose={() => setToast((t) => ({ ...t, open: false }))}
      />

      {/* Celebration khi hoàn thành tất cả */}
      <Celebration open={celebrate} onClose={() => setCelebrate(false)} />
    </div>
  );
}
