import { useState, useEffect } from 'react';
import {
  FiArrowLeft, FiTrash2, FiEdit, FiClock, FiFlag, FiCalendar
} from 'react-icons/fi';
import './TaskDetails.css';
import { auth, db } from "../../firebase";
import { doc, updateDoc, collection, addDoc, onSnapshot } from 'firebase/firestore';
import { useSwipeable } from 'react-swipeable';

const TaskDetails = ({ task, onUpdate, onDelete, onBack }) => {
  // Ensure we have a properly formatted task object
  const safeTask = {
    id: String(task.id || Date.now()),
    title: task.title || 'Untitled Task',
    progress: Number(task.progress) || 0,
    priority: task.priority || 'medium',
    deadline: task.deadline,
    tab: task.tab || { color: '#facc15' },
    createdAt: task.createdAt || new Date().toISOString(),
    description: task.description || '',
    submissions: task.submissions || [],
  };

  const [submissions, setSubmissions] = useState(safeTask.submissions);
  const [newSubmission, setNewSubmission] = useState('');
  const [submissionProgress, setSubmissionProgress] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [editedTask, setEditedTask] = useState({ ...safeTask });
  const [isExiting, setIsExiting] = useState(false);

  const taskId = String(task?.id || '');
  const userId = auth.currentUser?.uid;

  const handlers = useSwipeable({
    onSwipedRight: () => handleBack(),
    onSwipedDown: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
  });

  // Load submissions from Firebase
   useEffect(() => {
    if (!taskId || !userId) {
      const savedSubs = localStorage.getItem(`task-${taskId}-submissions`);
      if (savedSubs) setSubmissions(JSON.parse(savedSubs));
      return;
    }

    const submissionsRef = collection(db, 'users', userId, 'tasks', taskId, 'submissions');
    const unsubscribe = onSnapshot(submissionsRef, (snapshot) => {
      const subs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setSubmissions(subs);
      localStorage.setItem(`task-${taskId}-submissions`, JSON.stringify(subs));
    });

    return () => unsubscribe();
  }, [taskId, userId]);

  const handleAddSubmission = async () => {
    if (!newSubmission.trim() || !taskId) return;
    
    const currentProgress = task.progress || 0;
    const progressToAdd = Math.max(0, Math.min(
      Number(submissionProgress) || 0,
      100 - currentProgress
    ));
    
    if (progressToAdd <= 0) return;

    const submission = {
      text: newSubmission.trim(),
      progress: progressToAdd,
      date: new Date().toISOString(),
      userId: userId || 'anonymous'
    };

    try {
      // Update local state first
      const updatedSubmissions = [...submissions, submission];
      setSubmissions(updatedSubmissions);
      
      const newProgress = currentProgress + progressToAdd;
      const updatedTask = { 
        ...task, 
        progress: newProgress,
        submissions: updatedSubmissions
      };
      
      // Update parent component
      onUpdate(updatedTask);
      
      if (userId) {
        // Save submission to Firestore
        await addDoc(
          collection(db, 'users', userId, 'tasks', taskId, 'submissions'), 
          submission
        );
        
        // Update task progress in Firestore
        await updateDoc(
          doc(db, 'users', userId, 'tasks', taskId), 
          {
            progress: newProgress,
            updatedAt: new Date().toISOString()
          }
        );
      } else {
        // Local storage fallback
        localStorage.setItem(`task-${taskId}-submissions`, JSON.stringify(updatedSubmissions));
        localStorage.setItem(`task-${taskId}`, JSON.stringify(updatedTask));
      }

      setNewSubmission('');
      setSubmissionProgress(0);
    } catch (error) {
      console.error('Error adding submission:', error);
      setSubmissions(submissions);
    }
  };

  const handleBack = () => {
    setIsExiting(true);
    setTimeout(() => {
      onBack();
    }, 400);
  };

  const handleSave = () => {
    onUpdate(editedTask);
    setIsEditing(false);
  };

  const deadlineText = safeTask.deadline
    ? new Date(safeTask.deadline).toLocaleString(undefined, {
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
        <h2>{safeTask.title}</h2>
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
          {/* ... existing edit form ... */}
        </div>
      ) : (
        <div className="task-details-content">
          <div className="task-meta">
            <div className="meta-item">
              <FiFlag color={safeTask.tab.color} size={16} />
              <span>{safeTask.tab.name || 'No Tab'}</span>
            </div>
            <div className="meta-item">
              <FiCalendar size={16} />
              <span>{deadlineText}</span>
            </div>
          </div>

          {safeTask.description && (
            <div className="task-description">
              <p>{safeTask.description}</p>
            </div>
          )}

          <div className="task-progress-section">
            <h4>Progress</h4>
            <div className="progress-bar-container">
              <div 
                className="progress-bar-fill"
                style={{ width: `${safeTask.progress}%` }}
              />
            </div>
            <span className="task-progress-text">
              {safeTask.progress}% Complete ({100 - safeTask.progress}% remaining)
            </span>
          </div>

          <div className="task-submissions">
            <h4>Submissions ({submissions.length})</h4>
            <ul className="submission-list">
              {submissions.map((sub, index) => (
                <li key={index} className="submission-item">
                  <div className="submission-header">
                    <span>{new Date(sub.date).toLocaleString()}</span>
                    <span className="progress-badge">+{sub.progress}%</span>
                  </div>
                  <p className="submission-text">{sub.text}</p>
                </li>
              ))}
            </ul>

            <div className="add-submission">
              <textarea
                value={newSubmission}
                onChange={(e) => setNewSubmission(e.target.value)}
                placeholder="What did you accomplish?"
                rows={3}
              />
              <div className="submission-controls">
                <div className="progress-input">
                  <label>Progress added:</label>
                  <input
                    type="number"
                    min="0"
                    max={100 - safeTask.progress}
                    value={submissionProgress}
                    onChange={(e) => setSubmissionProgress(e.target.value)}
                  />
                  <span>% (max: {100 - safeTask.progress}%)</span>
                </div>
                <button 
                  onClick={handleAddSubmission}
                  className="primary-button"
                  disabled={!newSubmission.trim() || submissionProgress <= 0}
                >
                  Add Submission
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskDetails;