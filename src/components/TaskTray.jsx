import './TaskTray.css';
import TaskManager from './TaskManager/TaskManager';
import MusicPlayer from './MusicPlayer';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import WeeklySummary from './TaskManager/WeeklySummary';
import { auth, db } from '../firebase';  // Make sure db is imported
import { onAuthStateChanged } from 'firebase/auth';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';  // Add these imports

function TaskTray({ tasks = [], addTask, updateTask, deleteTask, setTasks, user }) {
  const [viewMode, setViewMode] = useState("tasks");
  const [isMinimized, setIsMinimized] = useState(true);
  const [tabs, setTabs] = useState([{ id: 'default', name: 'All Tasks', color: '#f1d763ff', icon: '📝' }]);
  const [showSummary, setShowSummary] = useState(false);
  const [completedTasks, setCompletedTasks] = useState([]);
  const [weeklyCompleted, setWeeklyCompleted] = useState(0);
  const [currentUser, setCurrentUser] = useState(null);

  
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      console.log('Auth state changed:', user);  // Debug log
      setCurrentUser(user);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    let unsubscribe;

    const loadCompletedTasks = async () => {
      if (currentUser) {
        console.log('User is logged in, UID:', currentUser.uid);  // Debug log
        
        try {
          
          const q = query(
            collection(db, 'users', currentUser.uid, 'completedTasks'),  // Fixed: using currentUser.uid
            orderBy('completedAt', 'desc')
          );
          
          unsubscribe = onSnapshot(q, 
            (querySnapshot) => {
              console.log('Firestore snapshot received with', querySnapshot.docs.length, 'docs');
              const tasks = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
              }));
              console.log('Parsed tasks:', tasks);
              setCompletedTasks(tasks);
            },
            (error) => {
              console.error('Firestore listener error:', error);
            }
          );
        } catch (error) {
          console.error('Error setting up Firestore listener:', error);
        }
      } else {
  console.log('No user, loading from localStorage');
  try {
    const saved = JSON.parse(localStorage.getItem('adhura-completed-local') || '[]');
    console.log('Loaded from localStorage:', saved);
    
    // Ensure localStorage tasks have the required fields
    const formattedTasks = saved.map(task => ({
      id: task.id || Date.now().toString(),
      title: task.title || 'Untitled Task',
      completedAt: task.completedAt || new Date().toISOString(), // Add default date if missing
      timeTaken: task.timeTaken || 0,
      ...task // Spread any other existing properties
    }));
    
    setCompletedTasks(formattedTasks);
  } catch (error) {
    console.error("Error loading local completed tasks:", error);
    setCompletedTasks([]);
  }
}
    };

    loadCompletedTasks();

    return () => {
      if (unsubscribe) {
        console.log('Cleaning up Firestore listener');
        unsubscribe();
      }
    };
  }, [currentUser]);

  // Calculate weekly completed tasks count
  useEffect(() => {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const weeklyTasks = completedTasks.filter(task => {
      if (!task.completedAt) return false;
      const completedDate = new Date(task.completedAt);
      return completedDate > oneWeekAgo;
    });

    setWeeklyCompleted(weeklyTasks.length);
  }, [completedTasks]);

 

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
                    user={currentUser}
                  />
                </div>
              ) : (
                <MusicPlayer />
              )}
            </motion.div>
          </AnimatePresence>
        )}


        
      </motion.div>
       {isMinimized && viewMode === "tasks" && weeklyCompleted > 0 && (
    <div style={{ 
      position: "absolute", 
      right: 16, 
      bottom: "calc(100%)",
      zIndex: 201
    }}>
      <div
        className="summary-circle"
        onClick={(e) => {
          e.stopPropagation();
          setShowSummary(prev => !prev);
        }}
        style={{
          marginLeft: 'auto'
        }}
      >
        <span className="checkmark">✓</span>
        <span className="completed-count">{weeklyCompleted}</span>
      </div>
      {showSummary && (
        <div 
          className="weekly-summary-container task-manager-fade-in"
          style={{
            right: -10,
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
<WeeklySummary user={currentUser} completedTasks={completedTasks} />
        </div>
      )}
    </div>
  )}

    </motion.div>

    
      </>
  );
}

export default TaskTray;