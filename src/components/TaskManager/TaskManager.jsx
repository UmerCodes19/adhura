import { useState, useEffect } from 'react';
import AddTaskModal from './AddTaskModal';
import TaskTabs from './TaskTabs';
import TaskList from './TaskList';
import TaskDetails from './TaskDetails';
import Loader from '../Loader';
import { FiPlus } from 'react-icons/fi';
import { auth, provider } from '../../firebase';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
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
import { db } from '../../firebase';
import useTasks from '../../hooks/useTasks';
import './TaskManager.css';

const TaskManager = () => {
  const [user, setUser] = useState(null);
  const [tabsLoadedFromFirestore, setTabsLoadedFromFirestore] = useState(false);
  const [activeTab, setActiveTab] = useState('default');
  const [showModal, setShowModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [viewMode, setViewMode] = useState('list');
const [tasks, saveTasks, tasksLoading] = useTasks(user);
  const [completedTasks, setCompletedTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
const [loadingTabs, setLoadingTabs] = useState(true);

useEffect(() => {
  const timer = setTimeout(() => {
    setLoadingTasks(false);
  }, 500); // Always show loader for 1 second

  return () => clearTimeout(timer);
}, []);

  // Initialize tabs state
  const [tabs, setTabs] = useState(() => {
    // Try to load from LOCAL storage first (for non-logged-in users)
    const localTabs = localStorage.getItem('adhura-tabs-local');
    if (localTabs) {
      const parsed = JSON.parse(localTabs);
      if (!parsed.some(tab => tab.id === 'default')) {
        return [{ id: 'default', name: 'All Tasks', color: '#f1d763ff', icon: '📝' }, ...parsed];
      }
      return parsed;
    }
    // Default state
    return [{ id: 'default', name: 'All Tasks', color: '#f1d763ff', icon: '📝' }];
  });


  // Auth state handler
   useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (u) {
        console.log('[Auth] Logged in as', u.uid);
        setUser(u);
      } else {
        console.log('[Auth] Logged out');
        // When logging out, switch to local tabs
        const localTabs = localStorage.getItem('adhura-tabs-local');
        if (localTabs) {
          setTabs(JSON.parse(localTabs));
        }
        setUser(null);
      }
    });
    return () => unsub();
  }, []);

  // Load Firestore tabs when user logs in
   useEffect(() => {
    if (!user) {
    return;
  }

    const userDoc = doc(db, 'users', user.uid, 'data', 'tabs');
    const unsubscribe = onSnapshot(userDoc, (docSnap) => {
      if (docSnap.exists()) {
        const firestoreTabs = docSnap.data()?.tabs || [];
        console.log('Loaded Firestore tabs:', firestoreTabs);
        
        // Use Firestore tabs but ensure default tab exists
        setTabs([{ id: 'default', name: 'All Tasks', color: '#f1d763ff', icon: '📝' }, ...firestoreTabs]);
        setTabsLoadedFromFirestore(true);
      } else {
        console.log('No Firestore tabs found');
        setTabsLoadedFromFirestore(true);
      }
    });

    return () => unsubscribe();
  }, [user]);




  // Save tabs to appropriate storage
useEffect(() => {
  if (!tabs || tabs.length === 0) return;

  if (user && tabsLoadedFromFirestore) {
    // ✅ Only save if we originally loaded from Firestore
    const userDoc = doc(db, 'users', user.uid, 'data', 'tabs');
    const userTabs = tabs.filter(tab => tab.id !== 'default');
    setDoc(userDoc, { tabs: userTabs })
      .then(() => console.log('Saved tabs to Firestore'))
      .catch(err => console.error('Error saving tabs to Firestore:', err));
  } else if (!user) {
    // Save to LOCAL storage when not logged in
    localStorage.setItem('adhura-tabs-local', JSON.stringify(tabs));
    console.log('Saved tabs to local storage');
  }
}, [tabs, user, tabsLoadedFromFirestore]);


  // Load completed tasks when user logs in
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

  // Optimistic UI update
  const updatedTasks = tasks.filter(t => t.id !== completedTask.id);
  saveTasks(updatedTasks);
  
  // Update completed tasks immediately
  setCompletedTasks(prev => [...prev, completionData]);

  if (user) {
    try {
      await addDoc(
        collection(db, 'users', user.uid, 'completedTasks'), 
        completionData
      );
      await deleteDoc(
        doc(db, 'users', user.uid, 'tasks', completedTask.id)
      );
    } catch (err) {
      console.error('Error completing task:', err);
      // Rollback optimistic updates
      saveTasks([...updatedTasks, completedTask]);
      setCompletedTasks(prev => prev.filter(t => t.id !== completedTask.id));
    }
  } else {
    const savedCompleted = JSON.parse(localStorage.getItem('adhura-completed-local') || '[]');
    localStorage.setItem('adhura-completed-local', JSON.stringify([...savedCompleted, completionData]));

    const currentTasks = JSON.parse(localStorage.getItem('adhura-tasks-local') || '[]');
    const updated = currentTasks.filter(t => t.id !== completedTask.id);
    localStorage.setItem('adhura-tasks-local', JSON.stringify(updated));
  }
};

  const addTask = async (newTask) => {
    const taskId = Date.now().toString();
    const taskData = {
      ...newTask,
      id: taskId,
      progress: 0,
      createdAt: new Date().toISOString(),
      userId: user?.uid || 'local',
      submissions: [],
      tabId: newTask.tabId || 'default'
    };

    const updatedTasks = [...tasks, taskData];
    saveTasks(updatedTasks);
    setShowModal(false);

    if (user) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'tasks', taskId), taskData);
      } catch (error) {
        console.error('Firestore save failed:', error);
        saveTasks(tasks);
      }
    }
  };

  const updateTask = async (updatedTask) => {
    const updated = tasks.map((t) => 
      t.id === updatedTask.id ? { ...t, ...updatedTask } : t
    );
    saveTasks(updated);
    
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
          }
        );
      } catch (error) {
        console.error('Error updating task in Firestore:', error);
      }
    }
    
    setViewMode('list');
  };

const deleteTask = async (id) => {
  const updated = tasks.filter((t) => t.id !== id);
  saveTasks(updated);

  if (selectedTask?.id === id) setViewMode('list');

  // 🔥 Add Firestore deletion if logged in
  if (user) {
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'tasks', id));
      console.log(`Deleted task ${id} from Firestore`);
    } catch (error) {
      console.error('Error deleting task from Firestore:', error);
    }
  } else {
    // LocalStorage deletion (if you're keeping tasks locally too)
    const localTasks = JSON.parse(localStorage.getItem('adhura-tasks-local') || '[]');
    const newLocalTasks = localTasks.filter((t) => t.id !== id);
    localStorage.setItem('adhura-tasks-local', JSON.stringify(newLocalTasks));
  }
};


  const addTab = (newTab) => {
    const tabId = `tab-${Date.now()}`;
    const newTabWithId = { ...newTab, id: tabId };
    
    setTabs(prev => {
      const updatedTabs = [...prev, newTabWithId];
      // Save to appropriate storage immediately
      if (user) {
        // Firestore save will happen in the tabs effect
        // But we'll also keep a local copy
        localStorage.setItem(`adhura-tabs-user-${user.uid}`, JSON.stringify(updatedTabs));
      } else {
        localStorage.setItem('adhura-tabs-local', JSON.stringify(updatedTabs));
      }
      return updatedTabs;
    });
  };
  const deleteTab = (tabId) => {
    if (tabId === 'default') return;

    setTabs(prev => {
      const updatedTabs = prev.filter(tab => tab.id !== tabId);
      localStorage.setItem('adhura-tabs', JSON.stringify(updatedTabs));
      return updatedTabs;
    });

    const updatedTasks = tasks.map(task => 
      task.tabId === tabId ? { ...task, tabId: 'default' } : task
    );
    saveTasks(updatedTasks);

    if (activeTab === tabId) {
      setActiveTab('default');
    }
  };

  const filteredTasks = activeTab === 'default' ? tasks : tasks.filter((t) => t.tabId === activeTab);

  if (viewMode === 'details' && selectedTask) {
    const fullTask = tasks.find(t => t.id === selectedTask.id) || selectedTask;
    return (
      <TaskDetails
        task={fullTask}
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
         {loadingTasks ? (
        <div className="loading-container">
          <Loader />
        </div>
      ) : filteredTasks.length === 0 ? (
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
            onTaskSelectChat={(task) => {
              setSelectedTask(task);
              
            }}
            onChatClose={(task) => {
              setSelectedTask(null);
              
            }}
            onDelete={deleteTask}
            onProgressChange={(id, progress) => {
              const updated = tasks.map((t) =>
                t.id === id ? { ...t, progress } : t
              );
              saveTasks(updated);
            }}
            onComplete={handleTaskComplete}
              selectedTask={selectedTask} // ✅ pass this

          />
        )}

        {filteredTasks.length > 0 && !showModal && (
  <button 
    className="floating-btn pulse-anim" 
    onClick={() => setShowModal(true)}
    aria-label="Add Task" 
  >
    +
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