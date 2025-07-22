import { FiTrash2, FiChevronRight, FiCheck } from 'react-icons/fi';
import { useEffect, useState, useRef } from 'react';

import { toast } from 'react-hot-toast';
import './TaskItem.css';

const TaskItem = ({ task, onSelect, onDelete, onProgressChange, onComplete }) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [progress, setProgress] = useState(task.progress || 0);
  const hasCompleted = useRef(false); // To track if we've already completed

  // Ensure task has required properties
  const safeTask = {
    id: String(task.id || Date.now()),
    title: task.title || 'Untitled Task',
    progress: progress,
    priority: task.priority || 'medium',
    deadline: task.deadline,
    tab: task.tab || { color: '#facc15' },
    createdAt: task.createdAt || new Date().toISOString(),
    description: task.description || '',
  };

  const tabColor = safeTask.tab.color;
  const priorityColor = {
    high: '#ef4444',
    medium: '#f59e0b',
    low: '#10b981',
  }[safeTask.priority] || '#9ca3af';

  const deadlineText = safeTask.deadline
    ? new Date(safeTask.deadline).toLocaleString(undefined, {
        dateStyle: 'short',
        timeStyle: 'short',
      })
    : 'No deadline';

  // Handle completion animation and removal
 useEffect(() => {
  if (progress >= 100 && !hasCompleted.current) {
    hasCompleted.current = true;
    handleComplete(); // Call handleComplete directly
  }
}, [progress, task]);


  const handleComplete = () => {
  console.log(`[Task Completed] ${task.title}`);

  if (!task.completed) {
    toast.success(`Task "${task.title}" completed!`, {
      position: 'bottom-left',
      style: {
        background: '#10b981',
        color: '#fff',
      },
      id: task.id
    });
  }

  setIsAnimating(true);

  // Delay both delete + complete callback to let animation play
  setTimeout(() => {
    onDelete(task.id);
    onComplete(task); // ✅ Now this happens AFTER animation
  }, 2500);
};



 

  return (
    <div
      className={`task-item-new ${isAnimating ? 'completed-animation' : ''}`}
      onClick={() => !isAnimating && onSelect(safeTask)}
      style={{
        backgroundColor: isAnimating 
          ? '#10b98122' 
          : `${tabColor}22`,
        '--priority-color': priorityColor,
        '--tab-color': tabColor,
        borderColor: priorityColor,
      }}
    >
      {isAnimating && (
        <div className="completion-overlay">
          <FiCheck size={24} className="checkmark" />
        </div>
      )}
      
      <div className="task-top">
        <div className="task-title-box">
          <h4 className="task-title-text">{safeTask.title}</h4>
          <span className="task-deadline">{deadlineText}</span>
        </div>
        <button
          className="task-delete-btn"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(safeTask.id);
          }}
        >
          <FiTrash2 size={15} />
        </button>
      </div>

      <div className="task-bottom">
        <div 
          className="task-progress-container"
          
        >
          <div className="task-progress-bar">
            <div
              className="task-fill"
              style={{ width: `${safeTask.progress}%` }}
            >
              <div className="progress-wave"></div>
            </div>
          </div>
        </div>
        <FiChevronRight className="chevron" />
      </div>
    </div>
  );
};

export default TaskItem;