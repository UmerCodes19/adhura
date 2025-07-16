import './TaskTray.css';
import TaskManager from './TaskManager/TaskManager';
import MusicPlayer from './MusicPlayer';
import { useState, useRef } from 'react';

function TaskTray({ tasks = [], addTask, updateTask, deleteTask, setTasks }) {
  const [viewMode, setViewMode] = useState("tasks");
  const [isMinimized, setIsMinimized] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [offsetY, setOffsetY] = useState(0);

  const contentRef = useRef(null);
  const startY = useRef(0);
  const lastOffset = useRef(isMinimized ? 200 : 0); // set initial based on state
  const didDrag = useRef(false);

  const pendingTasks = tasks?.filter(t => t.progress < 100);
  const total = tasks?.length;

  const handleStart = (e) => {
    if (e.type === 'mousedown' && e.buttons !== 1) return;

    setIsDragging(true);
    didDrag.current = false;
    startY.current = e.touches ? e.touches[0].clientY : e.clientY;

    if (contentRef.current) {
      contentRef.current.style.transition = 'none';
    }

    if (!e.touches) {
      window.addEventListener('mousemove', handleMove);
      window.addEventListener('mouseup', handleEnd);
    }
  };

  const handleMove = (e) => {
    if (!isDragging) return;

    didDrag.current = true;
    const currentY = e.touches ? e.touches[0].clientY : e.clientY;
    const delta = currentY - startY.current;
    const newOffset = Math.min(Math.max(-200, lastOffset.current + delta), 400); // allow upward drag

    if (contentRef.current) {
      contentRef.current.style.transform = `translateY(${newOffset}px)`;
    }

    setOffsetY(newOffset);
  };

  const handleEnd = () => {
    setIsDragging(false);
    window.removeEventListener('mousemove', handleMove);
    window.removeEventListener('mouseup', handleEnd);

    const shouldMinimize = offsetY > 50; // dragged down more than 50
    const finalOffset = shouldMinimize ? 200 : 0;

    if (contentRef.current) {
      contentRef.current.style.transition = 'transform 0.35s ease';
      contentRef.current.style.transform = `translateY(1px)`;
    }

    setIsMinimized(shouldMinimize);
    lastOffset.current = finalOffset;
    setOffsetY(finalOffset);
  };

  const handleClick = () => {
    if (didDrag.current) return;
    if (isMinimized) setIsMinimized(false);
  };

  return (
    <div className={`task-tray-container ${isMinimized ? 'minimized' : 'maximized'}`}>
      <div
        ref={contentRef}
        className="task-tray-content"
        onClick={handleClick}
      >
        <div
          className="drag-area"
          onMouseDown={handleStart}
          onMouseMove={handleMove}
          onMouseUp={handleEnd}
          onMouseLeave={() => isDragging && handleEnd()}
          onTouchStart={handleStart}
          onTouchMoveCapture={(e) => {
    const touch = e.touches[0];
    const deltaX = Math.abs(touch.clientX - startY.current);
    const deltaY = Math.abs(touch.clientY - startY.current);

    // prevent left-right swipes
    if (deltaX > deltaY) {
      e.preventDefault();
    }
    handleMove(e);
  }}
          onTouchEnd={handleEnd}
        />

        {isMinimized ? (
          <div className="tray-text">
            {viewMode === "tasks"
              ? total === 0
                ? "No tasks yet"
                : `Pending Tasks ${pendingTasks.length}/${total}`
              : "🎵 Now Playing..."}
          </div>
        ) : (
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
        )}
      </div>
    </div>
  );
}

export default TaskTray;
