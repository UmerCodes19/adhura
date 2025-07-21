import './TaskTray.css';
import TaskManager from './TaskManager/TaskManager';
import MusicPlayer from './MusicPlayer';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

function TaskTray({ tasks = [], addTask, updateTask, deleteTask, setTasks }) {
  const [viewMode, setViewMode] = useState("tasks");
  const [isMinimized, setIsMinimized] = useState(true);

  const pendingTasks = tasks?.filter(t => t.progress < 100);
  const total = tasks?.length;

  const trayVariants = {
    minimized: {
      height: 60,
      width: 280,
      borderRadius: 30,
      bottom: 20,
      left: '50%',
      x: '-50%',
      transition: { type: "spring", stiffness: 300, damping: 30 }
    },
    maximized: {
      height: "100dvh",
      width: "100vw",
      borderRadius: 10,
      bottom: 0,
      left: "50%",
      x: "-50%",
      paddingTop: 40,
      transition: { type: "spring", stiffness: 150, damping: 20 }
    }
  };

  return (
    <motion.div
      className={`task-tray-container`}
      animate={isMinimized ? "minimized" : "maximized"}
      variants={trayVariants}
      onClick={() => {
        if (isMinimized) setIsMinimized(false);
      }}
    >
      {/* Drag Handle - Only this area should be draggable */}
      <motion.div 
        className="drag-area"
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={0.2}
        dragMomentum={false}
        onDragEnd={(_, info) => {
          if (info.offset.y > 50) setIsMinimized(true);
          if (info.offset.y < -50) setIsMinimized(false);
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (isMinimized) setIsMinimized(false);
        }}
      />

      <motion.div
        className="task-tray-content"
        animate={{
          opacity: isMinimized ? 1 : 1,
          transition: { duration: 0.3 }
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
          <AnimatePresence mode="wait">
            <motion.div
              className="task-manager-container"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3 }}
            >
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
            </motion.div>
          </AnimatePresence>
        )}
      </motion.div>
    </motion.div>
  );
}

export default TaskTray;