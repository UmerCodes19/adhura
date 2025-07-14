// components/TaskManager/TaskManager.jsx
import { useState, useEffect } from 'react';
import AddTaskModal from './AddTaskModal';
import TaskTabs from './TaskTabs';
import TaskList from './TaskList';
import TaskDetails from './TaskDetails';
import { FiPlus } from 'react-icons/fi';
import './TaskManager.css';



const TaskManager = () => {
  const [tasks, setTasks] = useState([]);
  const [tabs, setTabs] = useState([
    { id: 'default', name: 'All Tasks', color: '#6366f1', icon: '📝' },
  ]);
  const [activeTab, setActiveTab] = useState('default');
  const [showModal, setShowModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [viewMode, setViewMode] = useState('list');

  useEffect(() => {
    const savedTasks = localStorage.getItem('adhura-tasks');
    const savedTabs = localStorage.getItem('adhura-tabs');
    if (savedTasks) setTasks(JSON.parse(savedTasks));
    if (savedTabs) setTabs(JSON.parse(savedTabs));
  }, []);

  useEffect(() => {
    localStorage.setItem('adhura-tasks', JSON.stringify(tasks));
    localStorage.setItem('adhura-tabs', JSON.stringify(tabs));
  }, [tasks, tabs]);

  const addTask = (newTask) => {
    setTasks([...tasks, { ...newTask, id: Date.now(), progress: 0 }]);
    setShowModal(false);
  };

  const updateTask = (updatedTask) => {
    setTasks(tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
    setViewMode('list');
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter((t) => t.id !== id));
    if (selectedTask?.id === id) setViewMode('list');
  };

  const addTab = (newTab) => {
    setTabs([...tabs, { ...newTab, id: `tab-${Date.now()}` }]);
  };

  const deleteTab = (tabId) => {
    setTasks(tasks.map((t) => (t.tabId === tabId ? { ...t, tabId: 'default' } : t)));
    setTabs(tabs.filter((tab) => tab.id !== tabId));
    if (activeTab === tabId) setActiveTab('default');
  };

  const filteredTasks = activeTab === 'default' ? tasks : tasks.filter((t) => t.tabId === activeTab);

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
      <div className="task-header">
        
        <TaskTabs
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onAddTab={addTab}
          onDeleteTab={deleteTab}
        />
      </div>

      {filteredTasks.length === 0 ? (
        <div className="no-tasks">
          <p>No tasks yet. Add one to get started!</p>
          <button className="add-task-btn" onClick={() => setShowModal(true)}>
            <FiPlus size={24} />
          </button>
        </div>
      ) : (
        <TaskList
          tasks={filteredTasks}
          onTaskSelect={(task) => {
            setSelectedTask(task);
            setViewMode('details');
          }}
          onDelete={deleteTask}
          onProgressChange={(id, progress) => {
            setTasks(tasks.map((t) => (t.id === id ? { ...t, progress } : t)));
          }}
        />
      )}

      {filteredTasks.length > 0 && (
        <button className="floating-btn" onClick={() => setShowModal(true)}>
          <FiPlus size={24} />
        </button>
      )}

      {showModal && (
        <AddTaskModal onClose={() => setShowModal(false)} onSubmit={addTask} tabs={tabs} />
      )}
    </div>
  );
};

export default TaskManager;
