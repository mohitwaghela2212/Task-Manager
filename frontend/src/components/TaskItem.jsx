import { useState, useRef, useEffect } from 'react';

function timeAgo(dateString) {
  const seconds = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateString).toLocaleDateString();
}

function TaskItem({ task, index, onToggle, onDelete, onUpdateTitle }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleEditSubmit = () => {
    const trimmed = editTitle.trim();
    if (trimmed !== '' && trimmed !== task.title) {
      onUpdateTitle(task.id, trimmed);
    } else {
      setEditTitle(task.title);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleEditSubmit();
    if (e.key === 'Escape') {
      setEditTitle(task.title);
      setIsEditing(false);
    }
  };

  const priority = task.priority || 'medium';

  return (
    <li
      className={`task-item priority-${priority} ${task.completed ? 'completed-item' : ''}`}
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      <div className="checkbox-wrapper">
        <input
          type="checkbox"
          className="custom-checkbox"
          checked={task.completed}
          onChange={() => onToggle(task.id, task.completed)}
          id={`cb-${task.id}`}
        />
      </div>

      <div className="task-content">
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            className="edit-input"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={handleEditSubmit}
            onKeyDown={handleKeyDown}
            maxLength={120}
          />
        ) : (
          <>
            <span
              className={`task-title ${task.completed ? 'completed' : ''}`}
              onDoubleClick={() => setIsEditing(true)}
            >
              {task.title}
            </span>
            <div className="task-meta">
              <span className={`priority-badge ${priority}`}>{priority}</span>
              <span className="task-time">{timeAgo(task.createdAt)}</span>
            </div>
          </>
        )}
      </div>

      <div className="task-actions">
        {!isEditing && (
          <button
            className="icon-btn edit"
            onClick={() => setIsEditing(true)}
            aria-label="Edit task"
            title="Edit task"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
          </button>
        )}
        <button
          className="icon-btn delete"
          onClick={() => onDelete(task.id)}
          aria-label="Delete task"
          title="Delete task"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
        </button>
      </div>
    </li>
  );
}

export default TaskItem;
