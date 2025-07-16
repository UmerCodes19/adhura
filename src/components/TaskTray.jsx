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

const mouseStartY = useRef(0);

const handleMouseDown = (e) => {
  mouseStartY.current = e.clientY;
};

const handleMouseUp = (e) => {
  const delta = e.clientY - mouseStartY.current;
  if (delta > threshold) {
    setIsMinimized(true); // drag down = minimize
  }
};

const [isDragging, setIsDragging] = useState(false);
const [trayY, setTrayY] = useState(0);
const startY = useRef(0);

const handleDragStart = (e) => {
  setIsDragging(true);
  startY.current = e.touches ? e.touches[0].clientY : e.clientY;
};

const handleDragMove = (e) => {
  if (!isDragging) return;
  const currentY = e.touches ? e.touches[0].clientY : e.clientY;
  const delta = currentY - startY.current;
  setTrayY(Math.max(0, Math.min(400, delta))); // Clamp drag range
};

const handleDragEnd = () => {
  setIsDragging(false);
  if (trayY > 150) setIsMinimized(true);
  else setIsMinimized(false);
  setTrayY(0); // Reset drag offset
};


  return (
    <div className={`task-tray-container ${isMinimized ? 'minimized' : 'maximized'}`}>
<div
  className="task-tray-content"
  onMouseDown={handleMouseDown}
  onMouseUp={handleMouseUp}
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
   <div className="task-manager-container">
  {viewMode === "tasks" ? (
    <div className="task-manager-wrapper">
      <TaskManager
        tasks={tasks}
        addTask={addTask}
        updateTask={updateTask}
        deleteTask={deleteTask}
        setTasks={setTasks}
        
      />
    </div>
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
