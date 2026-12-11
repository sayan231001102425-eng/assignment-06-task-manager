
import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";
import "./App.css";

function Layout({ children }) {
  return (
    <div className="app">
      <aside className="sidebar">
        <h2>TaskFlow.</h2>
        <nav>
          <Link to="/">Dashboard</Link>
          <Link to="/add">Add New Task</Link>
        </nav>
      </aside>

      <main className="main">
        <header>
          <h1>My Tasks</h1>
          <p>Organize your work and stay productive.</p>
        </header>
        {children}
      </main>
    </div>
  );
}

function Dashboard({ tasks, deleteTask }) {
  return (
    <Layout>
      <div className="topbar">
        <h2>All Tasks ({tasks.length})</h2>
        <Link className="add-btn" to="/add">+ Add Task</Link>
      </div>

      <div className="task-grid">
        {tasks.map((task) => (
          <div className="task-card" key={task.id}>
            <span className="status">{task.status}</span>
            <h3>{task.title}</h3>
            <p>{task.description}</p>
            <small>Due: {task.date || "No deadline"}</small>

            <div className="actions">
              <Link to={`/task/${task.id}`}>View</Link>
              <Link to={`/edit/${task.id}`}>Edit</Link>
              <button onClick={() => deleteTask(task.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      {tasks.length === 0 && <p>No tasks available. Add your first task!</p>}
    </Layout>
  );
}

function TaskForm({ addTask, tasks, updateTask, editMode = false }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const existingTask = tasks.find((task) => task.id === Number(id));

  const [title, setTitle] = useState(existingTask?.title || "");
  const [description, setDescription] = useState(existingTask?.description || "");
  const [date, setDate] = useState(existingTask?.date || "");
  const [status, setStatus] = useState(existingTask?.status || "Pending");

  function handleSubmit(e) {
    e.preventDefault();

    if (!title.trim()) return;

    const task = {
      id: editMode ? Number(id) : Date.now(),
      title,
      description,
      date,
      status,
    };

    if (editMode) {
      updateTask(task);
    } else {
      addTask(task);
    }

    navigate("/");
  }

  if (editMode && !existingTask) {
    return <Layout><h2>Task not found.</h2><Link to="/">Go Back</Link></Layout>;
  }

  return (
    <Layout>
      <form className="task-form" onSubmit={handleSubmit}>
        <h2>{editMode ? "Edit Task" : "Create New Task"}</h2>

        <label>Task Title</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter task title"
          required
        />

        <label>Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe your task"
        />

        <label>Due Date</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />

        <label>Status</label>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option>Pending</option>
          <option>In Progress</option>
          <option>Completed</option>
        </select>

        <button type="submit">
          {editMode ? "Update Task" : "Save Task"}
        </button>
      </form>
    </Layout>
  );
}

function TaskDetails({ tasks }) {
  const { id } = useParams();
  const task = tasks.find((item) => item.id === Number(id));

  if (!task) {
    return <Layout><h2>Task not found.</h2><Link to="/">Go Back</Link></Layout>;
  }

  return (
    <Layout>
      <div className="task-form">
        <h2>{task.title}</h2>
        <p>{task.description || "No description provided."}</p>
        <p><strong>Status:</strong> {task.status}</p>
        <p><strong>Due Date:</strong> {task.date || "Not set"}</p>
        <Link to="/">← Back to Dashboard</Link>
      </div>
    </Layout>
  );
}

function AppContent() {
  const [tasks, setTasks] = useState([]);

  const addTask = (task) => setTasks([...tasks, task]);

  const updateTask = (updatedTask) => {
    setTasks(tasks.map((task) =>
      task.id === updatedTask.id ? updatedTask : task
    ));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter((task) => task.id !== id));
  };

  return (
    <Routes>
      <Route path="/" element={<Dashboard tasks={tasks} deleteTask={deleteTask} />} />
      <Route path="/add" element={<TaskForm addTask={addTask} tasks={tasks} />} />
      <Route path="/task/:id" element={<TaskDetails tasks={tasks} />} />
      <Route path="/edit/:id" element={<TaskForm tasks={tasks} updateTask={updateTask} editMode />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
