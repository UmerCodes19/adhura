import { FiTrash2, FiChevronRight } from 'react-icons/fi';
import './TaskItem.css';

const TaskItem = ({ task, onSelect, onDelete }) => {
  const tabColor = task.tab?.color || '#facc15'; // Default gold
  const priorityColor = {
    high: '#ef4444',
    medium: '#f59e0b',
    low: '#10b981',
  }[task.priority] || '#9ca3af'; // Fallback gray

  const deadlineText = task.deadline
    ? new Date(task.deadline).toLocaleString(undefined, {
        dateStyle: 'short',
        timeStyle: 'short',
      })
    : 'No deadline';

  return (
    <div
      className="task-item-new"
      onClick={onSelect}
      style={{
        backgroundColor: `${tabColor}22`, // transparent tint
        border: `1px solid ${priorityColor}`, // border by priority
      }}
    >
      <div className="task-top">
        <div className="task-title-box">
          <h4 className="task-title-text">{task.title}</h4>
          <span className="task-deadline">{deadlineText}</span>
        </div>
        <button
          className="task-delete-btn"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
        >
          <FiTrash2 size={15} />
        </button>
      </div>

      <div className="task-bottom">
        <div className="task-progress-bar">
          <div
            className="task-fill"
            style={{ width: `${task.progress}%`, backgroundColor: tabColor }}
          ></div>
        </div>
        <span className="task-progress-text">{task.progress}%</span>
        <FiChevronRight className="chevron" />
      </div>
    </div>
  );
};

export default TaskItem;
