import { useEffect, useState } from 'react';
import { db } from '../../firebase';
import { onSnapshot, collection, getDocs, query, orderBy } from 'firebase/firestore';

const WeeklySummary = ({ user, completedTasks }) => {
  // Remove local state management since we'll receive completedTasks as prop
  const [isLoading, setIsLoading] = useState(false);

  // Filter tasks completed within the last 7 days
  const getWeeklyTasks = () => {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    return completedTasks.filter(task => {
      try {
        // Handle both Firestore timestamps and localStorage ISO strings
        const completedDate = task.completedAt?.toDate 
          ? task.completedAt.toDate() // Firestore timestamp
          : new Date(task.completedAt); // localStorage ISO string
        
        return completedDate > oneWeekAgo;
      } catch (e) {
        console.warn('Invalid date for task:', task);
        return false;
      }
    });
  };
  const weeklyTasks = getWeeklyTasks();

  return (
    <div className="weekly-summary">
      <h3 className="summary-title">Weekly Summary</h3>

      <div className="summary-stats">
        <p><strong>✔ Tasks completed:</strong> {weeklyTasks.length}</p>
        <p><strong>⏱ Avg. time:</strong> {calculateAverageTime(weeklyTasks)} hours</p>
      </div>

      <div className="completed-tasks-list">
        {weeklyTasks.length === 0 ? (
          <p className="empty-message">No tasks completed this week.</p>
        ) : (
          weeklyTasks.map((task, index) => (
            <div key={task.id || index} className="completed-task">
              <span>{task.title || 'Untitled Task'}</span>
              <span>{task.timeTaken ?? '—'} h</span>
            </div>
          ))
        )}
      </div>

      <style jsx>{`
         .summary-title {
          margin: 0 0 12px 0;
          font-size: 18px;
          color: #fff;
        }
        
        .summary-stats {
          display: flex;
          justify-content: space-between;
          font-size: 14px;
        }
        
        .summary-stats p {
          margin: 0;
          color: rgba(255, 255, 255, 0.8);
        }
        
        .completed-tasks-list {
          max-height: 200px;
          overflow-y: auto;
          padding-right: 8px;
        }
        
        /* Hide scrollbar but keep functionality */
        .completed-tasks-list::-webkit-scrollbar {
          width: 0;
          background: transparent;
        }
        
        .completed-task {
          display: flex;
          justify-content: space-between;
          padding: 10px 0;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          font-size: 14px;
          color: rgba(255, 255, 255, 0.9);
        }
        
        .completed-task:last-child {
          border-bottom: none;
        }
        
        .empty-message {
          font-style: italic;
          opacity: 0.7;
          margin: 0;
          text-align: center;
          padding: 8px 0;
          color: rgba(255, 255, 255, 0.6);
        }
      `}</style>
    </div>
  );
};

// Utility to calculate average time taken
const calculateAverageTime = (tasks) => {
  if (tasks.length === 0) return 0;
  const total = tasks.reduce((sum, task) => sum + (task.timeTaken || 0), 0);
  return (total / tasks.length).toFixed(1);
};

export default WeeklySummary;