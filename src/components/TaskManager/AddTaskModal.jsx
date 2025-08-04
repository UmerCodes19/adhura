// components/TaskManager/AddTaskModal.jsx
import { useState } from 'react';
import { FiX, FiCalendar, FiClock, FiFlag,FiPlus  } from 'react-icons/fi';
import './AddTaskModal.css'; // normal CSS

const priorityOptions = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

const AddTaskModal = ({ onClose, onSubmit, tabs }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadlineDate, setDeadlineDate] = useState('');
  const [deadlineTime, setDeadlineTime] = useState('');
  const [priority, setPriority] = useState('medium');
  const [tabId, setTabId] = useState('default');

  const handleSubmit = (e) => {
    e.preventDefault();
    const deadline = deadlineDate && deadlineTime
      ? new Date(`${deadlineDate}T${deadlineTime}`).toISOString()
      : null;

    onSubmit({
      title,
      description,
      deadline,
      priority,
      tabId,
      submissions: [],
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-header">
          <h3>Add New Task</h3>
          <button onClick={onClose} className="close-button">
            <FiX size={20} />
          </button>
        </div>

    <div className="modal-body">

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label><FiCalendar /> Deadline Date</label>
              <input
                type="date"
                value={deadlineDate}
                onChange={(e) => setDeadlineDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div className="form-group">
              <label><FiClock /> Time</label>
              <input
                type="time"
                value={deadlineTime}
                onChange={(e) => setDeadlineTime(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label><FiFlag /> Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                {priorityOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Category</label>
              <select value={tabId} onChange={(e) => setTabId(e.target.value)}>
                {tabs.map(tab => (
                  <option key={tab.id} value={tab.id}>{tab.icon} {tab.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" onClick={onClose} className="secondary-button">Cancel</button>
            <button type="submit" className="primary-button">Add Task</button>
          </div>
        </form>
        </div>
      </div>
    </div>
  );
};

export default AddTaskModal;
