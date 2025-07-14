// components/TaskManager/TaskItem.jsx
import { useState } from 'react';
import { FiTrash2, FiChevronRight, FiAward } from 'react-icons/fi';
import './TaskItem.css';

const TaskItem = ({ task, onSelect, onDelete }) => {
  const [hovered, setHovered] = useState(false);
  const tabColor = task.tab?.color || '#6366f1';

  const priorityColor = {
    high: '#ef4444',
    medium: '#f59e0b',
    low: '#10b981',
  }[task.priority];

  const deadlineText = task.deadline
    ? new Date(task.deadline).toLocaleString(undefined, {
        dateStyle: 'short',
        timeStyle: 'short',
      })
    : 'No deadline';

  return (
    <div 
      className="task-item"
      onClick={onSelect}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="task-header">
        <span className="task-category-marker" style={{ backgroundColor: tabColor }} />
        <h4 className="task-title">{task.title}</h4>
        <div className="task-priority" style={{ color: priorityColor }}>
          <FiAward size={14} />
        </div>
      </div>

      <div className="task-progress-container">
        <div 
          className="task-progress-bar"
          style={{ width: `${task.progress}%`, backgroundColor: tabColor }}
        />
        <span className="progress-text">{task.progress}%</span>
      </div>

      <div className="task-meta">
        <span className="task-deadline">{deadlineText}</span>
        <FiChevronRight className="details-arrow" />
      </div>

      {hovered && (
        <div className="task-actions">
          <button
            className="action-button delete-button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
          >
            <FiTrash2 size={15} />
          </button>
        </div>
      )}
    </div>
  );
};

export default TaskItem;
