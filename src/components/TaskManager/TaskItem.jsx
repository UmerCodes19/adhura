import { FiTrash2, FiChevronRight, FiCheck, FiMessageSquare  } from 'react-icons/fi';
import { useEffect, useState, useRef } from 'react';
import { askAI } from '../askAgent';// adjust path if needed
import { marked } from 'marked';

import { toast } from 'react-hot-toast';
import './TaskItem.css';

const TaskItem = ({ task, onSelect, onChatClose,onSelectChat, onDelete, onProgressChange, onComplete, isChatOpen }) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [progress, setProgress] = useState(task.progress || 0);
  const hasCompleted = useRef(false); // To track if we've already completed
  const [timeLeft, setTimeLeft] = useState(null);
const [isFailed, setIsFailed] = useState(false);
const [countdownNumber, setCountdownNumber] = useState(null);
const [showChatInput, setShowChatInput] = useState(false);
const [remainingTimeText, setRemainingTimeText] = useState('');
const [isFadingBack, setIsFadingBack] = useState(false);
const [chatHistory, setChatHistory] = useState([]);
const [chatInput, setChatInput] = useState('');
const [isSending, setIsSending] = useState(false);
const [isTyping, setIsTyping] = useState(false);

let interval;




  // Ensure task has required properties
  const safeTask = {
    id: String(task.id || Date.now()),
    title: task.title || 'Untitled Task',
    progress: progress,
    priority: task.priority || 'medium',
    deadline: task.deadline,
    tab: task.tab || { color: '#facc15' },
    createdAt: task.createdAt || new Date().toISOString(),
    description: task.description || '',
  };

  const tabColor = safeTask.tab.color;
  const priorityColor = {
    high: '#ef4444',
    medium: '#f59e0b',
    low: '#10b981',
  }[safeTask.priority] || '#9ca3af';

  const deadlineDate = new Date(safeTask.deadline);
const deadlineText = safeTask.deadline
  ? `${deadlineDate.toLocaleDateString()} ${deadlineDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}`
  : 'No deadline';

  // Handle completion animation and removal
 useEffect(() => {
  if (progress >= 100 && !hasCompleted.current) {
    hasCompleted.current = true;
    handleComplete(); // Call handleComplete directly
  }
}, [progress, task]);




  const handleComplete = () => {
  console.log(`[Task Completed] ${task.title}`);

  if (!task.completed) {
    toast.success(`Task "${task.title}" completed!`, {
      position: 'bottom-left',
      style: {
        background: '#10b981',
        color: '#fff',
      },
      id: task.id
    });
  }

  setIsAnimating(true);

  // Delay both delete + complete callback to let animation play
  setTimeout(() => {
    onDelete(task.id);
    onComplete(task); // ✅ Now this happens AFTER animation
  }, 2500);
};



useEffect(() => {
  if (!safeTask.deadline || hasCompleted.current) return;

  const updateTime = () => {
    const now = new Date();
    const deadline = new Date(safeTask.deadline);
    const diff = Math.floor((deadline - now) / 1000);
    setTimeLeft(diff);

    let remHours = Math.floor(diff / 3600);
let remMinutes = Math.floor((diff % 3600) / 60);
const remainingStr = `${remHours ? remHours + 'h ' : ''}${remMinutes}m left`;
setRemainingTimeText(remainingStr);


if (diff <= 10 && diff > 0) {
  setCountdownNumber(diff);
} else if (diff <= 0 && !isFailed && progress < 100) {
  setCountdownNumber(null); // <- clear instantly when it hits 0
  setIsFailed(true);        // <- show ❌ only after countdown gone
  clearInterval(interval);
  
  toast.error(`Task "${safeTask.title}" failed!`, {
    position: 'bottom-left',
    style: {
      background: '#450a0a',
      color: '#fff',
      border: '1px solid #b91c1c'
    },
    id: task.id
  });


  
  setTimeout(() => {
    onDelete(safeTask.id);
  }, 3000);
}

  };

  updateTime(); // ← run once
  interval = setInterval(updateTime, 1000);

  return () => clearInterval(interval);
}, [safeTask.deadline, progress]);

 

//ai

// TaskItem.js (add this useEffect)
useEffect(() => {
  if (showChatInput && chatHistory.length === 0) {
    // Only initialize if chat is opening and empty
    const initializeChat = async () => {
      const taskContext = {
        title: safeTask.title,
        description: safeTask.description,
        deadline: safeTask.deadline ? new Date(safeTask.deadline).toLocaleString() : null,
        priority: safeTask.priority,
        progress: safeTask.progress,
        submissions: safeTask.submissions || []
      };
      
      const aiGreeting = await askAI([], taskContext);
      setChatHistory([{ role: 'assistant', content: aiGreeting }]);
    };
    
    initializeChat();
  }
}, [showChatInput]);

// TaskItem.js (updated handleSendMessage function)
const handleSendMessage = async () => {
  if (!chatInput.trim()) return;

  const newMessage = { role: 'user', content: chatInput };
  const newHistory = [...chatHistory, newMessage];
  setChatHistory(newHistory);
  setChatInput('');
  setIsSending(true);
  setIsTyping(true); // Show typing indicator immediately

  const taskContext = {
    title: safeTask.title,
    description: safeTask.description,
    deadline: safeTask.deadline ? new Date(safeTask.deadline).toLocaleString() : null,
    priority: safeTask.priority,
    progress: safeTask.progress,
    submissions: safeTask.submissions || []
  };

  try {
    const aiReply = await askAI(newHistory, taskContext);
    // Only update chat history and hide typing when we have the full response
    setChatHistory(prev => [...newHistory, { role: 'assistant', content: aiReply }]);
  } catch (error) {
    setChatHistory(prev => [...newHistory, { role: 'assistant', content: "Sorry, I couldn't process that request." }]);
  } finally {
    setIsSending(false);
    setIsTyping(false); // Hide typing indicator when done
  }
};


  return (
  <div
  className={`task-item-new ${isChatOpen ? 'expanded-chat' : ''} ${isAnimating ? 'completed-animation' : ''} ${isFailed ? 'failed-animation' : ''}`}
onClick={() => {
  if (!isAnimating && !showChatInput) {
    onSelect(safeTask);
  }
}}
    style={{
      background: (() => {
        if (isAnimating) return '#10b98122';
        if (isFailed) return '#450a0a';

        const maxSeconds = 5 * 60 * 60; // 5 hours
        const minSeconds = 60; // 1 minute
        const clamped = Math.max(minSeconds, Math.min(timeLeft || 0, maxSeconds));
        const warningThreshold = 60 * 60; // 1 hour
const fadeRatio = timeLeft <= warningThreshold ? 1 - (timeLeft / warningThreshold) : 0;
const redAlpha = Math.min(fadeRatio * 0.6, 0.6); // Clamp to 0.6 max


const tabAlpha = '22'; // light tint of tab color
const redTint = `rgba(239, 68, 68, ${redAlpha.toFixed(2)})`;
return `linear-gradient(to bottom, ${tabColor}${tabAlpha}, ${redTint})`;
      })(),
      '--priority-color': priorityColor,
      '--tab-color': tabColor,
      borderColor: priorityColor,
    }}
  >
    {isAnimating && (
      <div className="completion-overlay">
        <FiCheck size={24} className="checkmark" />
      </div>
    )}

    {countdownNumber !== null && !isFailed && (
      <div className="deadline-countdown">{countdownNumber}</div>
    )}

    {isFailed && (
      <div className="failure-overlay">
        <span className="fail-cross">✖</span>
      </div>
    )}

    {showChatInput ? (
<div className={`chat-mode ${isFadingBack ? 'fade-out' : ''}`}>
        <div className="chat-header">
          <span className="chat-title">{safeTask.title}</span>
          <button
  className="back-btn"
  onClick={(e) => {
    e.stopPropagation();
    setIsFadingBack(true);
    setTimeout(() => {
      setShowChatInput(false);
      setIsFadingBack(false);
      onChatClose?.(); // 👈 call it here
    }, 200);
  }}
>
  Back
</button>

        </div>
      <div className="chat-messages">
  {chatHistory.map((msg, idx) => (
    <div
  key={idx}
  className={msg.role === 'user' ? 'chat-bubble user' : 'chat-bubble ai'}
  dangerouslySetInnerHTML={{ __html: marked.parse(msg.content) }}
></div>
  ))}
  {isTyping && (
    <div className="typing-indicator">
      <span className="dot"></span>
      <span className="dot"></span>
      <span className="dot"></span>
    </div>
  )}
</div>



<div className="chat-controls">
  <input
    type="text"
    className="chat-input"
    placeholder="Ask Adhura something about this task..."
    value={chatInput}
    onChange={(e) => setChatInput(e.target.value)}
    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
  />
  <button onClick={handleSendMessage} disabled={isSending}>
    {isSending ? '...' : 'Send'}
  </button>
</div>

      </div>
    ) : (
      <>
        <div className="task-top">
          <div className="task-title-box">
            <h4 className="task-title-text">{safeTask.title}</h4>
            <span className="task-deadline">{deadlineText}</span>
            {typeof timeLeft === 'number' && timeLeft > 0 && (
              <span className="task-remaining-time">{remainingTimeText}</span>
            )}
          </div>
          <button
            className="task-delete-btn"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(safeTask.id);
            }}
          >
            <FiTrash2 size={15} />
          </button>
        </div>

        <div className="task-bottom">
          <div className="task-progress-container">
            <div className="task-progress-bar">
              <div
                className="task-fill"
                style={{ width: `${safeTask.progress}%` }}
              >
                <div className="progress-wave"></div>
              </div>
            </div>
          </div>

          <button
  className="ask-icon-btn"
  onClick={(e) => {
    e.stopPropagation(); // prevents normal onClick
    onSelectChat?.();    // 🔥 trigger only the chat selection logic
    setShowChatInput(true);
  }}
>
  <FiMessageSquare size={16} />
</button>


          <FiChevronRight className="chevron" />
        </div>
      </>
    )}
  </div>
);

};

export default TaskItem;