// components/TaskManager/TaskManager.jsx
import { useState, useEffect } from 'react';
import AddTaskModal from './AddTaskModal';
import TaskTabs from './TaskTabs';
import TaskList from './TaskList';
import TaskDetails from './TaskDetails';
import { FiPlus } from 'react-icons/fi';
import { auth, provider } from '../../firebase';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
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
  if (!tabsLoadedFromFirestore) return; // ✅ only save when ready

  localStorage.setItem('adhura-tabs', JSON.stringify(tabs));

  if (user) {
    const userDoc = doc(db, 'users', user.uid, 'data', 'tabs');
    const userTabs = tabs.filter(tab => tab.id !== 'default');
    setDoc(userDoc, { tabs: userTabs });
  }
}, [tabs, user, tabsLoadedFromFirestore]);


  // Firebase Auth state
 useEffect(() => {
  const unsub = onAuthStateChanged(auth, (u) => {
    if (u) {
      console.log('[Auth] Logged in as', u.uid);
      setUser(u);
    } else {
      console.log('[Auth] Not logged in');
      setUser(null);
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
    await signInWithPopup(auth, provider);
  };

  const handleLogout = async () => {
    await signOut(auth);
    setUser(null);
  };

  const addTask = (newTask) => {
    const updated = [...tasks, { ...newTask, id: Date.now(), progress: 0 }];
    saveTasks(updated);
    setShowModal(false);
  };

  const updateTask = (updatedTask) => {
    const updated = tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t));
    saveTasks(updated);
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
    return (
      <TaskDetails
        task={selectedTask}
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
    tab: tabs.find((tab) => tab.id === task.tabId) || tabs[0], // attach tab info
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
