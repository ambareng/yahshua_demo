import { useEffect, useState } from 'react';
import * as api from './api';
import './App.css';

function TaskForm({ initial, onSubmit, onCancel, submitLabel }) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      await onSubmit({ title: title.trim(), description: description.trim() });
      if (!initial) {
        setTitle('');
        setDescription('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Task title *"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />
      <textarea
        placeholder="Description (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={2}
      />
      <div className="form-actions">
        <button type="submit" className="btn primary" disabled={submitting || !title.trim()}>
          {submitting ? 'Saving…' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

function TaskItem({ task, onToggle, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <li className="task-item editing">
        <TaskForm
          initial={task}
          submitLabel="Save"
          onCancel={() => setEditing(false)}
          onSubmit={async (data) => {
            await onUpdate(task.id, data);
            setEditing(false);
          }}
        />
      </li>
    );
  }

  return (
    <li className={`task-item${task.completed ? ' completed' : ''}`}>
      <label className="task-check">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task.id)}
        />
      </label>
      <div className="task-body">
        <span className="task-title">{task.title}</span>
        {task.description && <p className="task-description">{task.description}</p>}
        <span className="task-date">
          Created {new Date(task.created_at).toLocaleString()}
        </span>
      </div>
      <div className="task-actions">
        <button className="btn" onClick={() => setEditing(true)}>
          Edit
        </button>
        <button className="btn danger" onClick={() => onDelete(task.id)}>
          Delete
        </button>
      </div>
    </li>
  );
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const withErrorHandling = async (action) => {
    setError(null);
    try {
      await action();
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    }
  };

  const loadTasks = () =>
    withErrorHandling(async () => {
      const data = await api.getTasks();
      setTasks(data);
    });

  useEffect(() => {
    loadTasks().finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = (data) =>
    withErrorHandling(async () => {
      const created = await api.createTask(data);
      setTasks((prev) => [created, ...prev]);
    });

  const handleUpdate = (id, data) =>
    withErrorHandling(async () => {
      const updated = await api.updateTask(id, data);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    });

  const handleToggle = (id) =>
    withErrorHandling(async () => {
      const updated = await api.toggleTask(id);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    });

  const handleDelete = (id) =>
    withErrorHandling(async () => {
      await api.deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    });

  const remaining = tasks.filter((t) => !t.completed).length;

  return (
    <div className="app">
      <header className="app-header">
        <h1>Task Manager</h1>
        {!loading && (
          <p className="subtitle">
            {tasks.length} task{tasks.length !== 1 && 's'} · {remaining} remaining
          </p>
        )}
      </header>

      {error && (
        <div className="error-banner" role="alert">
          <span>{error}</span>
          <button className="btn" onClick={() => setError(null)}>
            Dismiss
          </button>
        </div>
      )}

      <section className="card">
        <h2>Add a task</h2>
        <TaskForm submitLabel="Add task" onSubmit={handleCreate} />
      </section>

      <section className="card">
        <h2>Tasks</h2>
        {loading ? (
          <p className="muted">Loading tasks…</p>
        ) : tasks.length === 0 ? (
          <p className="muted">No tasks yet. Add one above to get started.</p>
        ) : (
          <ul className="task-list">
            {tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={handleToggle}
                onUpdate={handleUpdate}
                onDelete={handleDelete}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
