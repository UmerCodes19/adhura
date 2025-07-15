// components/TaskManager/TaskDetails.jsx
import { useState } from 'react';
import {
  FiArrowLeft, FiTrash2, FiEdit, FiClock, FiFlag, FiCalendar
} from 'react-icons/fi';
import './TaskDetails.css';
import { db, storage } from "../../firebase";
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { doc, addDoc, collection } from 'firebase/firestore';
import { useSwipeable } from 'react-swipeable';



const TaskDetails = ({ task, onUpdate, onDelete, onBack }) => {

 const handlers = useSwipeable({
  onSwipedRight: () => handleBack(),  // go back
  onSwipedDown: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
});




  const [newProgress, setNewProgress] = useState('');
const [newFile, setNewFile] = useState(null);
const [isExiting, setIsExiting] = useState(false);
const handleBack = () => {
  setIsExiting(true);
  setTimeout(() => {
    onBack();
  }, 400); // match animation duration
};



  const [newSubmission, setNewSubmission] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editedTask, setEditedTask] = useState({ ...task });

 const handleAddSubmission = async () => {
  if (!newSubmission.trim()) return;

  let fileUrl = null;
  if (newFile) {
    const fileRef = ref(storage, `submissions/${Date.now()}-${newFile.name}`);
    await uploadBytes(fileRef, newFile);
    fileUrl = await getDownloadURL(fileRef);
  }

  await addDoc(collection(db, 'tasks', task.id, 'submissions'), {
    text: newSubmission.trim(),
    progress: Number(newProgress) || 0,
    date: new Date().toISOString(),
    fileUrl,
  });

  setNewSubmission('');
  setNewProgress('');
  setNewFile(null);
};



  const handleSave = () => {
    onUpdate(editedTask);
    setIsEditing(false);
  };

  const deadlineText = task.deadline
    ? new Date(task.deadline).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : 'No deadline';

  return (


<div {...handlers} className={`task-details-container ${isExiting ? 'exit' : ''}`}>
      <div className="task-details-header">
<button onClick={handleBack} className="back-button">
          <FiArrowLeft size={20} />
        </button>
        <h2>{task.title}</h2>
        <div className="detail-actions">
          <button onClick={() => setIsEditing(!isEditing)} className="action-button" aria-label="Edit">
            <FiEdit size={18} />
          </button>
          <button onClick={onDelete} className="action-button delete-button" aria-label="Delete">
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
              onChange={(e) => setEditedTask({ ...editedTask, title: e.target.value })}
            />
          </div>
         <div className="form-group">
  <label>Progress (%)</label>
  <input
    type="number"
    min="0"
    max="100"
    value={newProgress}
    onChange={(e) => setNewProgress(e.target.value)}
  />
</div>

<div className="form-group">
  <label>Attach image/file</label>
  <input
    type="file"
    accept="image/*,.pdf"
    onChange={(e) => setNewFile(e.target.files[0])}
/>
</div>


          <div className="form-actions">
            <button onClick={() => setIsEditing(false)} className="secondary-button">Cancel</button>
            <button onClick={handleSave} className="primary-button">Save Changes</button>
          </div>
        </div>
      ) : (
        <div className="task-details-content">
          <div className="task-meta-info">
            <div className="meta-item">
              <FiCalendar size={16} />
              <span>{new Date(task.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="meta-item">
              <FiClock size={16} />
              <span>{deadlineText}</span>
            </div>
            <div className="meta-item">
              <FiFlag size={16} />
              <span>
                Priority:{' '}
                <span style={{ 
                  color: {
                    high: '#ef4444',
                    medium: '#f59e0b',
                    low: '#10b981',
                  }[task.priority]
                }}>
                  {task.priority}
                </span>
              </span>
            </div>
          </div>

          <div className="task-description">
            <h4>Description</h4>
            <p>{task.description || 'No description provided.'}</p>
          </div>

          <div className="task-progress-section">
            <h4>Progress</h4>
            <div className="progress-bar-container">
              <div 
                className="progress-bar-fill"
                style={{ width: `${task.progress}%` }}
              />
            </div>
            <span className="task-progress-text">{task.progress}% Complete</span>
          </div>

          <div className="task-submissions">
            <h4>Submissions</h4>
            <ul className="submission-list">
  {task.submissions.map((sub, index) => (
    <li key={index} className="submission-item">
      <div className="submission-header">
        <span>{new Date(sub.date).toLocaleString()}</span>
        <span>Progress: {sub.progress}%</span>
      </div>
      <p className="submission-text">{sub.text}</p>

      {/* 👇 File/image preview goes here */}
      {sub.file && typeof sub.file === 'string' && (
  <div style={{ marginTop: '10px' }}>
    {sub.file.includes('image') ? (
      <img
        src={sub.file}
        alt="attachment"
        style={{ maxWidth: '100%', borderRadius: '6px' }}
      />
    ) : (
      <a
        href={sub.file}
        target="_blank"
        rel="noopener noreferrer"
        style={{ color: '#facc15' }}
      >
        View attachment
      </a>
    )}
  </div>
)}

    </li>
  ))}
</ul>


            <div className="add-submission">
              <textarea
                value={newSubmission}
                onChange={(e) => setNewSubmission(e.target.value)}
                
                placeholder="Write a submission note..."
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
