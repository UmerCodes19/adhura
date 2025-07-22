// components/TaskManager/TaskList.jsx
import TaskItem from './TaskItem';
import './TaskList.css';

const TaskList = ({ tasks, onTaskSelect, onDelete, onProgressChange, onComplete }) => {
  return (
    <div className="task-list-container">
      {tasks.map(task => (
        <TaskItem
          key={task.id}
          task={task}
          onSelect={() => onTaskSelect(task)}
          onDelete={() => onDelete(task.id)}
          onProgressChange={(progress) => onProgressChange(task.id, progress)}
          onComplete={onComplete}  // Add this line
        />
      ))}
    </div>
  );
};

export default TaskList;