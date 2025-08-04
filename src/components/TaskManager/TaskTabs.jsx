// components/TaskManager/TaskTabs.jsx
import { useState } from 'react';
import { FiPlus, FiX } from 'react-icons/fi';
import './TaskTabs.css';

const TaskTabs = ({ tabs, activeTab, onTabChange, onAddTab, onDeleteTab }) => {
  const [showAddTab, setShowAddTab] = useState(false);
  const [newTabName, setNewTabName] = useState('');
  const [newTabColor, setNewTabColor] = useState('#6366f1');
  const [newTabIcon, setNewTabIcon] = useState('📝');

  const handleAddTab = () => {
    if (newTabName.trim()) {
      onAddTab({
        name: newTabName.trim(),
        color: newTabColor,
        icon: newTabIcon,
      });
      setNewTabName('');
      setShowAddTab(false);
    }
  };

  return (
    <div
  className="taskTabsScroll"
  onTouchStart={(e) => e.stopPropagation()}
  onTouchMove={(e) => e.stopPropagation()}
  onTouchEnd={(e) => e.stopPropagation()}
>

      <div className="taskTabsScroll">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`taskTab ${activeTab === tab.id ? 'active' : ''}`}
            data-isdefault={tab.id === 'default'}
            onClick={() => onTabChange(tab.id)}
            style={{ '--tab-color': tab.color }}
          >
            <span className="tabIcon">{tab.icon}</span>
            <span className="tabName">{tab.name}</span>
            {tab.id !== 'default' && (
              <span
  className="deleteTabButton"
  role="button"
  tabIndex={0}
  onClick={(e) => {
    e.stopPropagation();
    onDeleteTab(tab.id);
  }}
>
  <FiX size={12} />
</span>

            )}
          </button>
        ))}
       <button className="addTabButton" onClick={() => setShowAddTab(true)}>
  +
</button>

      </div>

      {showAddTab && (

            <div className="modal-overlay">
        <div className="addTabModal">
          <h4>Create New Category</h4>
          <input
            type="text"
            value={newTabName}
            onChange={(e) => setNewTabName(e.target.value)}
            placeholder="Category name"
          />
          <div className="tabOptionsRow">
            <label>Color:</label>
            <input type="color" value={newTabColor} onChange={(e) => setNewTabColor(e.target.value)} />
            <label>Icon:</label>
            <input
              type="text"
              value={newTabIcon}
              onChange={(e) => setNewTabIcon(e.target.value)}
              placeholder="📝"
              maxLength={2}
            />
          </div>
  <div className="modalButtons">
            <button className="secondary-button" onClick={() => setShowAddTab(false)}>Cancel</button>
            <button className="primary-button" onClick={handleAddTab}>Create</button>
          </div>
        </div>
         </div>

      )}
    </div>
    
  );
};

export default TaskTabs;
