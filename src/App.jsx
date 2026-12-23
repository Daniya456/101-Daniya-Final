
import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:5000/api/tasks";

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    title: "",
    description: "",
    priority: "Medium",
    due_date: "",
    status: "Pending"
  };

  const [form, setForm] = useState(emptyForm);

  async function loadTasks() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API);
      if (!response.ok) throw new Error("Could not load tasks");

      const data = await response.json();
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      setError("");

      const response = await fetch(
        editingId ? `${API}/${editingId}` : API,
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form)
        }
      );

      const result = await response.json();

      if (!response.ok) throw new Error(result.message);

      setForm(emptyForm);
      setEditingId(null);
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  function editTask(task) {
    setForm({
      title: task.title,
      description: task.description,
      priority: task.priority,
      due_date: task.due_date,
      status: task.status
    });

    setEditingId(task.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function toggleStatus(task) {
    try {
      const response = await fetch(`${API}/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: task.status === "Done" ? "Pending" : "Done"
        })
      });

      if (!response.ok) throw new Error("Could not update task");

      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteTask(id) {
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) throw new Error("Could not delete task");

      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  const filteredTasks = tasks.filter((task) => {
    const matchesFilter = filter === "All" || task.status === filter;
    const matchesSearch = task.title.toLowerCase().includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const pendingCount = tasks.filter((task) => task.status === "Pending").length;
  const doneCount = tasks.filter((task) => task.status === "Done").length;

  return (
    <main className="app">
      <header className="header">
        <div>
          <p className="eyebrow">STAY ORGANIZED</p>
          <h1>Student Task Tracker</h1>
          <p>Plan your work. Complete your goals.</p>
        </div>
        <div className="header-icon">✓</div>
      </header>

      <section className="stats">
        <article className="stat-card">
          <span>Total Tasks</span>
          <strong>{tasks.length}</strong>
        </article>
        <article className="stat-card">
          <span>Pending</span>
          <strong>{pendingCount}</strong>
        </article>
        <article className="stat-card">
          <span>Completed</span>
          <strong>{doneCount}</strong>
        </article>
      </section>

      <section className="form-card">
        <h2>{editingId ? "Edit Task" : "Add New Task"}</h2>

        <form onSubmit={handleSubmit}>
          <label>Task Title</label>
          <input
            required
            value={form.title}
            placeholder="Enter task title"
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />

          <label>Description</label>
          <textarea
            required
            value={form.description}
            placeholder="Describe your task"
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          <div className="form-row">
            <div>
              <label>Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>

            <div>
              <label>Due Date</label>
              <input
                type="date"
                required
                value={form.due_date}
                onChange={(e) => setForm({ ...form, due_date: e.target.value })}
              />
            </div>
          </div>

          <button className="primary-btn" type="submit">
            {editingId ? "Update Task" : "Add Task"}
          </button>

          {editingId && (
            <button
              type="button"
              className="cancel-btn"
              onClick={() => {
                setForm(emptyForm);
                setEditingId(null);
              }}
            >
              Cancel
            </button>
          )}
        </form>
      </section>

      <section className="tasks-section">
        <div className="tasks-heading">
          <div>
            <h2>Your Tasks</h2>
            <p>Manage your daily work</p>
          </div>
        </div>

        <input
          className="search"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="filters">
          {["All", "Pending", "Done"].map((item) => (
            <button
              key={item}
              className={filter === item ? "filter active" : "filter"}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {error && <p className="error">{error}</p>}

        {loading ? (
          <p>Loading tasks...</p>
        ) : filteredTasks.length === 0 ? (
          <p className="empty">No tasks found. Add your first task!</p>
        ) : (
          <div className="task-list">
            {filteredTasks.map((task) => (
              <article className="task-card" key={task.id}>
                <div className="task-top">
                  <h3>{task.title}</h3>
                  <span className={`priority ${task.priority.toLowerCase()}`}>
                    {task.priority}
                  </span>
                </div>

                <p>{task.description}</p>

                <div className="task-meta">
                  <span>Due: {task.due_date}</span>
                  <span className={task.status === "Done" ? "done" : "pending"}>
                    {task.status}
                  </span>
                </div>

                <div className="task-actions">
                  <button onClick={() => toggleStatus(task)}>
                    Mark {task.status === "Done" ? "Pending" : "Done"}
                  </button>
                  <button onClick={() => editTask(task)}>Edit</button>
                  <button className="delete-btn" onClick={() => deleteTask(task.id)}>
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer>Student Task Tracker · Stay focused and achieve more!</footer>
    </main>
  );
}

export default App;
