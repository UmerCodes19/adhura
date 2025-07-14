// components/PendingSummary.jsx
import './PendingSummary.css';

const PendingSummary = ({ tasks, onMinimize }) => {
  const pendingTasks = tasks.filter(task => task.progress < 100);
  const total = tasks.length;

  return (
    <div className="pending-summary-container">
      <div className="pending-summary-bar">
        <h4>
          {total === 0 
            ? "Let's Get It Done 🚀"
            : `Pending Tasks: ${pendingTasks.length} / ${total}`}
        </h4>
      </div>

      <div className="pending-task-list">
        {pendingTasks.length > 0 ? (
          pendingTasks.slice(0, 5).map(task => (
            <div className="task-preview" key={task.id}>
              <p>{task.title}</p>
              <div className="task-progress">
                <div style={{ width: `${task.progress}%` }} />
              </div>
            </div>
          ))
        ) : (
          <p className="no-task-msg">You're all caught up! 🎉</p>
        )}
      </div>
    </div>
  );
};

export default PendingSummary;
