import './TaskTray.css';
import TaskManager from './TaskManager/TaskManager';
import { useState, useRef } from 'react';
import MusicPlayer from './MusicPlayer'; // assuming same folder as TaskTray.jsx




function TaskTray({ tasks = [], addTask, updateTask, deleteTask, setTasks }) {
  const [isMinimized, setIsMinimized] = useState(true);
  const [viewMode, setViewMode] = useState("tasks"); // or "music"


  const pendingTasks = tasks?.filter(t => t.progress < 100) || [];
  const total = tasks?.length || 0;



  const touchStartX = useRef(0);
const touchEndX = useRef(0);

const handleTouchStart = (e) => {
  touchStartX.current = e.touches[0].clientX;
};

const handleTouchEnd = () => {
  const delta = touchStartX.current - touchEndX.current;
  if (Math.abs(delta) > 50) {
    if (delta > 0) {
      setViewMode("music"); // Swipe left
    } else {
      setViewMode("tasks"); // Swipe right
    }
  }
};

const handleTouchMove = (e) => {
  touchEndX.current = e.touches[0].clientX;
};



const touchStartY = useRef(0);
const touchEndY = useRef(0);

const handleVerticalTouchStart = (e) => {
  touchStartY.current = e.touches[0].clientY;
};

const handleVerticalTouchMove = (e) => {
  touchEndY.current = e.touches[0].clientY;
};

const handleVerticalTouchEnd = () => {
  const deltaY = touchStartY.current - touchEndY.current;
  const threshold = 40; // Minimum swipe distance

  if (deltaY > threshold) {
    setIsMinimized(false); // Swipe up = expand
  }

  // Optional: allow swipe down to minimize
  if (deltaY < -threshold) {
    setIsMinimized(true);
  }
};


  
  return (
    <div className={`task-tray-container ${isMinimized ? 'minimized' : 'maximized'}`}>
<div
  className="task-tray-content"
  onClick={() => isMinimized && setIsMinimized(false)}
  onTouchStart={handleVerticalTouchStart}
  onTouchMove={handleVerticalTouchMove}
  onTouchEnd={handleVerticalTouchEnd}
>
        {isMinimized ? (
  <div className="tray-text">
    {viewMode === "tasks"
      ? total === 0
        ? "No tasks yet"
        : `Pending Tasks ${pendingTasks.length}/${total}`
      : "🎵 Now Playing..."}
  </div>
) : (
  <>
    <button className="close-btn" onClick={() => setIsMinimized(true)}>✕</button>
    <div className="task-manager-fade-in">
      {viewMode === "tasks" ? (
        <TaskManager
          tasks={tasks}
          addTask={addTask}
          updateTask={updateTask}
          deleteTask={deleteTask}
          setTasks={setTasks}
        />
      ) : (
        <MusicPlayer />
      )}
    </div>
  </>
)}

      </div>
    </div>
  );
}

export default TaskTray;
