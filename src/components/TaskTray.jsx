import './TaskTray.css';
import TaskManager from './TaskManager/TaskManager';
import MusicPlayer from './MusicPlayer';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import WeeklySummary from './TaskManager/WeeklySummary';

function TaskTray({ tasks = [], addTask, updateTask, deleteTask, setTasks, user }) {
  const [viewMode, setViewMode] = useState("tasks");
  const [isMinimized, setIsMinimized] = useState(true);
  const [tabs, setTabs] = useState([{ id: 'default', name: 'All Tasks', color: '#f1d763ff', icon: '📝' }]);
  const [weeklyCompleted, setWeeklyCompleted] = useState(0);
const [showSummary, setShowSummary] = useState(false);

  // Load tabs from localStorage or Firestore
  useEffect(() => {
    if (user) {
      // Load from Firestore
      const userDoc = doc(db, 'users', user.uid, 'data', 'tabs');
      const unsubscribe = onSnapshot(userDoc, (docSnap) => {
        if (docSnap.exists()) {
          const firestoreTabs = docSnap.data()?.tabs || [];
          setTabs([{ id: 'default', name: 'All Tasks', color: '#f1d763ff', icon: '📝' }, ...firestoreTabs]);
        }
      });
      return () => unsubscribe();
    } else {
      // Load from localStorage
      const savedTabs = localStorage.getItem('adhura-tabs');
      if (savedTabs) {
        setTabs(JSON.parse(savedTabs));
      }
    }
  }, [user]);

  // Calculate weekly completed tasks
 

  const pendingTasks = tasks?.filter(t => t.progress < 100);
  const total = tasks?.length;

  // Count tasks per tab
  const getTabCounts = () => {
    return tabs.map(tab => {
      const count = pendingTasks.filter(task => task.tabId === tab.id).length;
      return { ...tab, count };
    }).filter(tab => tab.count > 0);
  };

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
   <>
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
          <div className="tray-minimized-content">
            <div className="tray-text">
              {viewMode === "tasks" ? (
                total === 0 ? (
                  "No tasks yet"
                ) : (
                  <div className="pending-tasks-display">
                    <span className="pending-text">Pending</span>
                    <div className="tab-dots-container">
                      {getTabCounts().map(tab => (
                        <div 
                          key={tab.id} 
                          className="tab-dot" 
                          style={{ 
                            backgroundColor: tab.color,
                            '--pulse-color': tab.color
                          }}
                          data-count={tab.count}
                        >
                          <span className="dot-tooltip">
                            {tab.name}: {tab.count}
                          </span>
                        </div>
                      ))}
                    </div>
                    <span className="task-count">
                      {pendingTasks.length}/{total}
                    </span>
                  </div>
                )
              ) : (
                "🎵 Now Playing..."
              )}
            </div>
            
           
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
                    user={user}
                  />
                </div>
              ) : (
                <MusicPlayer />
              )}
            </motion.div>
          </AnimatePresence>
        )}


        
      </motion.div>
      {isMinimized && viewMode === "tasks" && total > 0 && (
  <div style={{ 
    position: "absolute", 
    right: 16, 
    bottom: "calc(100% )",
    zIndex: 201 // Make sure it's above the tray
  }}>
    <div
      className="summary-circle"
      onClick={(e) => {
        e.stopPropagation();
        setShowSummary(prev => !prev);
      }}
      style={{
        marginLeft: 'auto' // Push to the right
      }}
    >
      <span className="checkmark">✓</span>
    </div>
    {showSummary && (
      <div 
        className="weekly-summary-container task-manager-fade-in"
        style={{
          right: -10, // Adjust this to fine-tune horizontal position
          bottom: "calc(100% + 16px)",
          transformOrigin: 'bottom right'
        }}
      >
        <button className="close-btn" onClick={(e) => {
          e.stopPropagation();
          setShowSummary(false);
        }}>
          ✕
        </button>
        <WeeklySummary user={user} />
      </div>
    )}
  </div>
)}

    </motion.div>

    
      </>
  );
}

export default TaskTray;