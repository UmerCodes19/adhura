import './TaskTray.css';
import TaskManager from './TaskManager/TaskManager';
import { useState, useRef } from 'react';
import MusicPlayer from './MusicPlayer'; // assuming same folder as TaskTray.jsx




function TaskTray({ tasks = [], addTask, updateTask, deleteTask, setTasks }) {
  const [isMinimized, setIsMinimized] = useState(true);
  const [viewMode, setViewMode] = useState("tasks"); // or "music"


  const pendingTasks = tasks?.filter(t => t.progress < 100) || [];
  const total = tasks?.length || 0;


const touchStartY = useRef(0);
const touchCurrentY = useRef(0);
const threshold = 50; // Required distance to trigger swipe

const handleVerticalTouchStart = (e) => {
  touchStartY.current = e.touches[0].clientY;
  touchCurrentY.current = touchStartY.current;
};

const handleVerticalTouchMove = (e) => {
  touchCurrentY.current = e.touches[0].clientY;
};

const handleVerticalTouchEnd = () => {
  const deltaY = touchStartY.current - touchCurrentY.current;

  if (deltaY > threshold) {
    setIsMinimized(false); // swipe up → expand
  } else if (deltaY < -threshold) {
    setIsMinimized(true); // swipe down → minimize
  }

  // Reset
  touchStartY.current = 0;
  touchCurrentY.current = 0;
};


const handleHorizontalTouchStart = (e) => {
  if (!isMinimized) {
    e.stopPropagation(); // prevent parent gesture
  }
};
const handleHorizontalTouchMove = (e) => {
  if (!isMinimized) {
    e.stopPropagation();
  }
};
const handleHorizontalTouchEnd = (e) => {
  if (!isMinimized) {
    e.stopPropagation();
  }
};


  
  return (
    <div className={`task-tray-container ${isMinimized ? 'minimized' : 'maximized'}`}>
<div
  className="task-tray-content"
  onClick={() => isMinimized && setIsMinimized(false)}
  onTouchStart={(e) => {
    handleVerticalTouchStart(e);
    handleHorizontalTouchStart(e);
  }}
  onTouchMove={(e) => {
    handleVerticalTouchMove(e);
    handleHorizontalTouchMove(e);
  }}
  onTouchEnd={(e) => {
    handleVerticalTouchEnd();
    handleHorizontalTouchEnd(e);
  }}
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
