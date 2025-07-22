import { useEffect, useState } from 'react';
import { db } from '../../firebase';
import { collection, getDocs } from 'firebase/firestore';

const WeeklySummary = ({ user }) => {
  const [completedTasks, setCompletedTasks] = useState([]);

  useEffect(() => {
    const loadCompletedTasks = async () => {
      if (user) {
        const querySnapshot = await getDocs(
          collection(db, 'users', user.uid, 'completedTasks')
        );
        setCompletedTasks(querySnapshot.docs.map(doc => doc.data()));
      } else {
        const saved = JSON.parse(localStorage.getItem('completedTasks') || '[]');
        setCompletedTasks(saved);
      }
    };
    loadCompletedTasks();
  }, [user]);

  // Get tasks completed in the last 7 days
  const getWeeklyTasks = () => {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
    return completedTasks.filter(task => {
      const completedDate = new Date(task.completedAt);
      return completedDate > oneWeekAgo;
    });
  };

  const weeklyTasks = getWeeklyTasks();

  return (
    <div className="weekly-summary">
      <h3>Weekly Summary</h3>
      <div className="summary-stats">
        <p>Tasks completed: {weeklyTasks.length}</p>
        <p>Average time: {calculateAverageTime(weeklyTasks)} hours</p>
      </div>
      
      <div className="completed-tasks-list">
        {weeklyTasks.map(task => (
          <div key={task.id} className="completed-task">
            <span>{task.title}</span>
            <span>{task.timeTaken} hours</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const calculateAverageTime = (tasks) => {
  if (tasks.length === 0) return 0;
  const total = tasks.reduce((sum, task) => sum + task.timeTaken, 0);
  return (total / tasks.length).toFixed(1);
};

export default WeeklySummary;