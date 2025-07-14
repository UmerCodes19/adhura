// components/TaskManager/TaskDetails.jsx
import { useState } from 'react';
import { FiArrowLeft, FiTrash2, FiEdit, FiClock, FiFlag, FiCalendar } from 'react-icons/fi';
import './TaskDetails.css';

const TaskDetails = ({ task, onUpdate, onDelete, onBack }) => {
  const [newSubmission, setNewSubmission] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editedTask, setEditedTask] = useState({ ...task });

  const handleAddSubmission = () => {
    if (newSubmission.trim()) {
      const updatedTask = {
        ...task,
        submissions: [
          ...task.submissions,
          {
            text: newSubmission.trim(),
            date: new Date().toISOString(),
            progress: task.progress,
          },
        ],
      };
      onUpdate(updatedTask);
      setNewSubmission('');
    }
  };

  const handleSave = () => {
    onUpdate(editedTask);
    setIsEditing(false);
  };

  const deadlineText = task.deadline
    ? new Date(task.deadline).toLocaleString(undefined, {
        dateStyle: 'short',
        timeStyle: 'short',
      })
    : 'No deadline';

  return (
    <div className="task-details-container">
      <div className="task-details-header">
        <button onClick={onBack} className="back-button">
          <FiArrowLeft size={20} />
        </button>
        <h2>{task.title}</h2>
        <div className="detail-actions">
          <button 
            onClick={() => setIsEditing(!isEditing)}
            className="action-button"
          >
            <FiEdit size={18} />
          </button>
          <button 
            onClick={onDelete}
            className="action-button delete-button"
          >
            <FiTrash2 size={18} />
          </button>
        </div>
      </div>

      {isEditing ? (
        <div className="task-edit-form glassmorphic">
          <div className="form-group">
            <label>Title</label>
            <input
              type="text"
              value={editedTask.title}
              onChange={(e) => setEditedTask({...editedTask, title: e.target.value})}
            />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea
              value={editedTask.description}
              onChange={(e) => setEditedTask({...editedTask, description: e.target.value})}
              rows={4}
            />
          </div>
          <div className="form-actions">
            <button onClick={() => setIsEditing(false)} className="secondary-button">
              Cancel
            </button>
            <button onClick={handleSave} className="primary-button">
              Save Changes
            </button>
          </div>
        </div>
      ) : (
        <div className="task-details-content">
          <div className="task-meta-info">
            <div className="meta-item">
              <FiCalendar size={16} />
              <span>Created: {new Date(task.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="meta-item">
              <FiClock size={16} />
              <span>Deadline: {deadlineText}</span>
            </div>
            <div className="meta-item">
              <FiFlag size={16} />
              <span>Priority: <span style={{ 
                color: {
                  high: '#ef4444',
                  medium: '#f59e0b',
                  low: '#10b981',
                }[task.priority]
              }}>{task.priority}</span></span>
            </div>
          </div>

          <div className="task-description">
            <h4>Description</h4>
            <p>{task.description || 'No description provided.'}</p>
          </div>

          <div className="task-progress-section">
            <h4>Progress: {task.progress}%</h4>
            <div className="progress-bar-container">
              <div 
                className="progress-bar-fill"
                style={{ width: `${task.progress}%` }}
              />
            </div>
          </div>

          <div className="task-submissions">
            <h4>Submissions</h4>
            {task.submissions?.length > 0 ? (
              <ul className="submission-list">
                {task.submissions.map((sub, index) => (
                  <li key={index} className="submission-item glassmorphic">
                    <div className="submission-header">
                      <span className="submission-date">
                        {new Date(sub.date).toLocaleString()}
                      </span>
                      <span className="submission-progress">
                        Progress: {sub.progress}%
                      </span>
                    </div>
                    <p className="submission-text">{sub.text}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No submissions yet.</p>
            )}

            <div className="add-submission">
              <textarea
                value={newSubmission}
                onChange={(e) => setNewSubmission(e.target.value)}
                placeholder="Add a submission note..."
                rows={3}
              />
              <button 
                onClick={handleAddSubmission}
                className="primary-button"
                disabled={!newSubmission.trim()}
              >
                Add Submission
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskDetails;