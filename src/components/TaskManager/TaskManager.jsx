// components/TaskManager/TaskManager.jsx
import { useState, useEffect } from 'react';
import AddTaskModal from './AddTaskModal';
import TaskTabs from './TaskTabs';
import TaskList from './TaskList';
import TaskDetails from './TaskDetails';
import { FiPlus } from 'react-icons/fi';
import { auth, provider } from '../../firebase';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
// Add these imports at the top of TaskManager.jsx
import { 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc,
  setDoc,
  onSnapshot 
} from 'firebase/firestore';

import { db } from '../../firebase'; // make sure this is correct

import useTasks from '../../hooks/useTasks';
import './TaskManager.css';



const TaskManager = () => {
  const [user, setUser] = useState(null);
  const [tabsLoadedFromFirestore, setTabsLoadedFromFirestore] = useState(false);

  const [tabs, setTabs] = useState([
    { id: 'default', name: 'All Tasks', color: '#f1d763ff', icon: '📝' },
  ]);
  const [activeTab, setActiveTab] = useState('default');
  const [showModal, setShowModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [viewMode, setViewMode] = useState('list');

  const [tasks, saveTasks] = useTasks(user);
const [completedTasks, setCompletedTasks] = useState([]);



  
  useEffect(() => {
  if (!user) return;

  const userDoc = doc(db, 'users', user.uid, 'data', 'tabs');
  const unsubscribe = onSnapshot(userDoc, (docSnap) => {
    if (docSnap.exists()) {
      const firestoreTabs = docSnap.data()?.tabs || [];
      console.log('[Firestore Tabs]', firestoreTabs);
      setTabs([{ id: 'default', name: 'All Tasks', color: '#f1d763ff', icon: '📝' }, ...firestoreTabs]);
      setTabsLoadedFromFirestore(true); // ✅ mark that we just loaded
    } else {
      console.log('[Firestore Tabs] Document does not exist yet');
      setTabsLoadedFromFirestore(true); // still mark as loaded
    }
  });

  return () => unsubscribe();
}, [user]);



useEffect(() => {
  if (!user) return;

  const loadCompletedTasks = async () => {
    try {
      const completedQuery = collection(db, 'users', user.uid, 'completedTasks');
      const completedSnapshot = await getDocs(completedQuery);
      setCompletedTasks(completedSnapshot.docs.map(doc => doc.data()));
    } catch (error) {
      console.error("Error loading completed tasks:", error);
    }
  };

  loadCompletedTasks();
}, [user]);



const handleTaskComplete = async (completedTask) => {
  const createdAt = new Date(completedTask.createdAt);
  const completedAt = new Date();
  const timeTaken = Math.round((completedAt - createdAt) / (1000 * 60 * 60)); // Hours

  const completionData = {
    id: completedTask.id,
    title: completedTask.title,
    createdAt: completedTask.createdAt,
    completedAt: completedAt.toISOString(),
    timeTaken: timeTaken,
    tab: completedTask.tab
  };

  // Optimistic UI update - remove from local tasks immediately
  const updatedTasks = tasks.filter(t => t.id !== completedTask.id);
  saveTasks(updatedTasks);
  setCompletedTasks(prev => [...prev, completionData]);

  if (user) {
    try {
      // 1. Save to completedTasks
      await addDoc(
        collection(db, 'users', user.uid, 'completedTasks'), 
        completionData
      );

      // 2. Remove from active tasks
      await deleteDoc(
        doc(db, 'users', user.uid, 'tasks', completedTask.id)
      );
    } catch (err) {
      console.error('Error completing task:', err);
      // Rollback optimistic update if error occurs
      saveTasks([...updatedTasks, completedTask]);
    }
  } else {
    // Local storage fallback
    const savedCompleted = JSON.parse(localStorage.getItem('completedTasks') || '[]');
    localStorage.setItem('completedTasks', JSON.stringify([...savedCompleted, completionData]));

    const currentTasks = JSON.parse(localStorage.getItem('adhura-tasks-local') || '[]');
    const updated = currentTasks.filter(t => t.id !== completedTask.id);
    localStorage.setItem('adhura-tasks-local', JSON.stringify(updated));
  }
};

useEffect(() => {
  if (!tabsLoadedFromFirestore) return; // ✅ only save when ready

  localStorage.setItem('adhura-tabs', JSON.stringify(tabs));

  if (user) {
    const userDoc = doc(db, 'users', user.uid, 'data', 'tabs');
    const userTabs = tabs.filter(tab => tab.id !== 'default');
    setDoc(userDoc, { tabs: userTabs });
  }
}, [tabs, user, tabsLoadedFromFirestore]);


  // Firebase Auth state
 // Inside your main useEffect for auth state
useEffect(() => {
  const unsub = onAuthStateChanged(auth, (u) => {
    if (u) {
      console.log('[Auth] Logged in as', u.uid);
      setUser(u);
      // useTasks will automatically load Firestore tasks
    } else {
      console.log('[Auth] Not logged in');
      setUser(null);
      // useTasks will automatically load local-only tasks
    }
  });
  return () => unsub();
}, []);


  // Local storage fallback for tabs only
useEffect(() => {
  if (!user && !tabsLoadedFromFirestore) {
    const savedTabs = localStorage.getItem('adhura-tabs');
    if (savedTabs) setTabs(JSON.parse(savedTabs));
  }
}, [user, tabsLoadedFromFirestore]);


  useEffect(() => {
    localStorage.setItem('adhura-tabs', JSON.stringify(tabs));
  }, [tabs]);

  const handleLogin = async () => {
  try {
    const result = await signInWithPopup(auth, provider);
    setUser(result.user);
    // The useTasks hook will automatically handle Firestore sync
  } catch (error) {
    console.error('Login failed:', error);
  }
};

const handleLogout = async () => {
  try {
    // Save current tasks to user-specific cache before logging out
    if (user) {
      localStorage.setItem(`adhura-tasks-${user.uid}`, JSON.stringify(tasks));
    }
    
    await signOut(auth);
    setUser(null);
    
    // Switch to local-only tasks
    const localTasks = localStorage.getItem('adhura-tasks-local');
    saveTasks(localTasks ? JSON.parse(localTasks) : []);
  } catch (error) {
    console.error('Logout failed:', error);
  }
};
 // In your TaskManager component, modify the addTask function:
const addTask = async (newTask) => {
  const taskId = Date.now().toString();
  const taskData = {
    ...newTask,
    id: taskId,
    progress: 0,
    createdAt: new Date().toISOString(),
    userId: user?.uid || 'local',
    submissions: [],
    tabId: newTask.tabId || 'default' // Ensure tabId is included
  };

  // Optimistic local update
  const updatedTasks = [...tasks, taskData];
  saveTasks(updatedTasks);
  setShowModal(false);

  // Sync with Firestore if logged in
  if (user) {
    try {
      await setDoc(doc(db, 'users', user.uid, 'tasks', taskId), taskData);
    } catch (error) {
      console.error('Firestore save failed:', error);
      // Revert local changes if needed
      saveTasks(tasks);
    }
  }
};
const updateTask = async (updatedTask) => {
  // Update local state immediately
  const updated = tasks.map((t) => 
    t.id === updatedTask.id ? { ...t, ...updatedTask } : t
  );
  saveTasks(updated);
  
  // Sync with Firestore if logged in
  if (user) {
    try {
      await updateDoc(
        doc(db, 'users', user.uid, 'tasks', updatedTask.id), 
        {
          progress: updatedTask.progress,
          updatedAt: new Date().toISOString(),
          title: updatedTask.title,
          description: updatedTask.description,
          priority: updatedTask.priority,
          deadline: updatedTask.deadline,
          tabId: updatedTask.tabId
          // Note: We don't update submissions here as they're stored separately
        }
      );
    } catch (error) {
      console.error('Error updating task in Firestore:', error);
    }
  }
  
  setViewMode('list');
};

  const deleteTask = (id) => {
    const updated = tasks.filter((t) => t.id !== id);
    saveTasks(updated);
    if (selectedTask?.id === id) setViewMode('list');
  };

const saveTabsToStorage = (tabs) => {
  localStorage.setItem('adhura-tabs', JSON.stringify(tabs));
};



  const addTab = (newTab) => {
  const updatedTabs = [...tabs, { ...newTab, id: `tab-${Date.now()}` }];
  setTabs(updatedTabs);
  saveTabsToStorage(updatedTabs); // ✅ persist tabs
};

const deleteTab = (tabId) => {
  const updatedTasks = tasks.map((t) =>
    t.tabId === tabId ? { ...t, tabId: 'default' } : t
  );
  saveTasks(updatedTasks);
  const updatedTabs = tabs.filter((tab) => tab.id !== tabId);
  setTabs(updatedTabs);
  saveTabsToStorage(updatedTabs); // ✅ persist after delete
  if (activeTab === tabId) setActiveTab('default');
};

  const filteredTasks =
    activeTab === 'default' ? tasks : tasks.filter((t) => t.tabId === activeTab);

 if (viewMode === 'details' && selectedTask) {
  // Find the full task from your tasks state
  const fullTask = tasks.find(t => t.id === selectedTask.id) || selectedTask;
  return (
    <TaskDetails
      task={fullTask}  // Pass the complete task object
      onUpdate={updateTask}
      onDelete={() => deleteTask(selectedTask.id)}
      onBack={() => setViewMode('list')}
    />
  );
}

  return (
    <div className="task-manager glass-focus">
  <div className="task-header-fixed">
        <TaskTabs
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onAddTab={addTab}
          onDeleteTab={deleteTab}
        />

       
      </div>

    <div className="task-scroll">

      {filteredTasks.length === 0 ? (
        <div className="no-tasks">
          <p>No tasks yet. Add one to get started!</p>
          <button className="add-task-btn" onClick={() => setShowModal(true)}>
            <FiPlus size={24} />
          </button>
        </div>
      ) : (
       <TaskList
  tasks={filteredTasks.map((task) => ({
    ...task,
    tab: tabs.find((tab) => tab.id === task.tabId) || tabs[0],
  }))}
  onTaskSelect={(task) => {
    setSelectedTask(task);
    setViewMode('details');
  }}
  onDelete={deleteTask}
  onProgressChange={(id, progress) => {
    const updated = tasks.map((t) =>
      t.id === id ? { ...t, progress } : t
    );
    saveTasks(updated);
  }}
  onComplete={handleTaskComplete}  // Add this line
/>

      )}

      {filteredTasks.length > 0 && (
        <button className="floating-btn" onClick={() => setShowModal(true)}>
          <FiPlus size={24} />
        </button>
      )}

      

      {showModal && (
        <AddTaskModal
          onClose={() => setShowModal(false)}
          onSubmit={addTask}
          tabs={tabs}
        />
      )}
            </div>

    </div>

  );
};

export default TaskManager;
