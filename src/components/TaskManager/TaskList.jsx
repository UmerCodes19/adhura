// components/TaskManager/TaskList.jsx
import TaskItem from './TaskItem';
import './TaskList.css';

const TaskList = ({ tasks, selectedTask, onTaskSelect,onTaskSelectChat,onChatClose, onDelete, onProgressChange, onComplete }) => {
  return (
    <div className="task-list-container">
      {tasks.map(task => (
        <TaskItem
          key={task.id}
          task={task}
            isChatOpen={selectedTask?.id === task.id}
          onSelect={() => onTaskSelect(task)}
            onSelectChat={() => onTaskSelectChat(task)}   // for chat mode selection
            onChatClose={() => onChatClose(task)}   // for chat mode selection
          onDelete={() => onDelete(task.id)}
          onProgressChange={(progress) => onProgressChange(task.id, progress)}
          onComplete={onComplete}  // Add this line
        />
      ))}
    </div>
  );
};

export default TaskList;