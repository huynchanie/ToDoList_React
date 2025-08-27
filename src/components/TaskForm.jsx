import { useState } from "react";

export default function TaskForm({ onClose, onSave }) {
  const [taskName, setTaskName] = useState("");
  const [taskType, setTaskType] = useState("");
  const [errors, setErrors] = useState({ name: "", type: "" });

  const handleSubmit = () => {
    const next = { name: "", type: "" };

    if (!taskName.trim()) next.name = "Task name is required!";
    if (!taskType) next.type = "Please select a task type!";

    setErrors(next);

    if (!next.name && !next.type) {
      onSave({ name: taskName, type: taskType });
      setTaskName("");
      setTaskType("");
      setErrors({ name: "", type: "" });
    }
  };

  return (
    <>
      {/* Name */}
      <div className="form-group">
        <label className="form-group-lable">Name</label>
        <div className="form-control">
          <input
            type="text"
            placeholder="Task name"
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
          />
          {errors.name && <p className="error-text">{errors.name}</p>}
        </div>
      </div>

      {/* Type */}
      <div className="form-group">
        <label className="form-group-lable">Type</label>
        <div className="form-control">
          <div className="radio-group ">
            {["Design", "Frontend", "Backend", "Devops"].map((type) => (
              <label key={type} className={`radio-option ${type.toLowerCase()}`}>
                <input
                  type="radio"
                  name="type"
                  value={type}
                  checked={taskType === type}
                  onChange={(e) => setTaskType(e.target.value)}
                />
                <span>{type}</span>
              </label>
            ))}
          </div>
          {errors.type && <p className="error-text">{errors.type}</p>}
        </div>
      </div>

      {/* Actions */}
      <div className="modal-actions">
        <button onClick={onClose} className="btn-cancel">Cancel</button>
        <button onClick={handleSubmit} className="btn-save">Save changes</button>
      </div>
    </>
  );
}
