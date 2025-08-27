import TaskForm from "./TaskForm";

export default function TaskModal({ onClose, onSave }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">Create task</h2>
        <p className="modal-subtitle">
          Make changes to your tasks here. Click save when you're done.
        </p>

        <TaskForm onClose={onClose} onSave={onSave} />
      </div>
    </div>
  );
}
