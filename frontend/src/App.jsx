import { useState, useEffect, useCallback } from 'react';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import StatsBar from './components/StatsBar';
import ToastContainer from './components/ToastContainer';
import ConfirmDialog from './components/ConfirmDialog';
import './index.css';

const API_URL = 'http://localhost:5000/tasks';

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [toasts, setToasts] = useState([]);
  const [confirmDialog, setConfirmDialog] = useState(null);

  // Theme toggle
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  // Toast helper
  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  }, []);

  // Fetch tasks
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setTasks(data);
    } catch {
      setError('Could not connect to the server. Ensure the backend is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  const addTask = async (title, priority) => {
    try {
      setError(null);
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, priority })
      });
      if (!res.ok) throw new Error('Failed to add');
      const newTask = await res.json();
      setTasks(prev => [...prev, newTask]);
      addToast('Task created successfully!', 'success');
    } catch {
      setError('Failed to add task.');
      addToast('Failed to add task', 'error');
    }
  };

  const toggleTask = async (id, currentStatus) => {
    try {
      setError(null);
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !currentStatus })
      });
      if (!res.ok) throw new Error('Failed to update');
      const updatedTask = await res.json();
      setTasks(prev => prev.map(t => t.id === id ? updatedTask : t));
      addToast(updatedTask.completed ? 'Task completed! 🎉' : 'Task reopened', 'success');
    } catch {
      addToast('Failed to update task status', 'error');
    }
  };

  const updateTaskTitle = async (id, newTitle) => {
    try {
      setError(null);
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle })
      });
      if (!res.ok) throw new Error('Failed to update');
      const updatedTask = await res.json();
      setTasks(prev => prev.map(t => t.id === id ? updatedTask : t));
      addToast('Task title updated', 'info');
    } catch {
      addToast('Failed to update task title', 'error');
    }
  };

  const deleteTask = async (id) => {
    const task = tasks.find(t => t.id === id);
    setConfirmDialog({
      title: 'Delete Task',
      message: `Are you sure you want to delete "${task?.title}"? This action cannot be undone.`,
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
          if (!res.ok) throw new Error('Failed to delete');
          setTasks(prev => prev.filter(t => t.id !== id));
          addToast('Task deleted', 'success');
        } catch {
          addToast('Failed to delete task', 'error');
        }
      },
      onCancel: () => setConfirmDialog(null)
    });
  };

  const clearCompleted = async () => {
    const completedTasks = tasks.filter(t => t.completed);
    if (completedTasks.length === 0) return;

    setConfirmDialog({
      title: 'Clear Completed',
      message: `Delete ${completedTasks.length} completed task${completedTasks.length > 1 ? 's' : ''}? This cannot be undone.`,
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          await Promise.all(
            completedTasks.map(t => fetch(`${API_URL}/${t.id}`, { method: 'DELETE' }))
          );
          setTasks(prev => prev.filter(t => !t.completed));
          addToast(`Cleared ${completedTasks.length} completed task(s)`, 'success');
        } catch {
          addToast('Failed to clear completed tasks', 'error');
        }
      },
      onCancel: () => setConfirmDialog(null)
    });
  };

  // Derived state
  const filteredTasks = tasks
    .filter(task => {
      if (filter === 'active') return !task.completed;
      if (filter === 'completed') return task.completed;
      return true;
    })
    .filter(task =>
      task.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

  const completedCount = tasks.filter(t => t.completed).length;
  const activeCount = tasks.filter(t => !t.completed).length;

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-row">
          <h1>Task Manager</h1>
        </div>
        <p>Organize your work, beautifully.</p>
        <button className="theme-toggle" onClick={toggleTheme} title="Toggle theme">
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </header>

      <StatsBar total={tasks.length} active={activeCount} completed={completedCount} />

      {error && <div className="error-state">⚠️ {error}</div>}

      <TaskForm onAdd={addTask} />

      <div className="search-bar">
        <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          className="search-input"
          type="text"
          placeholder="Search tasks..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="controls-row">
        <div className="filters">
          {['all', 'active', 'completed'].map(f => (
            <button
              key={f}
              className={`filter-btn ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        {completedCount > 0 && (
          <button className="clear-completed-btn" onClick={clearCompleted}>
            Clear completed ({completedCount})
          </button>
        )}
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="spinner" />
          <p>Loading tasks...</p>
        </div>
      ) : (
        <TaskList
          tasks={filteredTasks}
          onToggle={toggleTask}
          onDelete={deleteTask}
          onUpdateTitle={updateTaskTitle}
        />
      )}

      <div className="keyboard-hint">
        <span className="kbd">Enter</span> to save edits ·
        <span className="kbd">Esc</span> to cancel ·
        Double-click title to edit
      </div>

      <ToastContainer toasts={toasts} />
      {confirmDialog && <ConfirmDialog {...confirmDialog} />}
    </div>
  );
}

export default App;
