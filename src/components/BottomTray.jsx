import { useState, useRef, useEffect } from 'react';
import TaskTray from './TaskTray';
import MusicPlayer from './MusicPlayer';
import './BottomTray.css';

function BottomTray({ audioRef, ...props }) {
  const [activeView, setActiveView] = useState('tasks');
  const [transitioning, setTransitioning] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [currentHint, setCurrentHint] = useState('');
  const touchStartX = useRef(null);
  const touchEndX = useRef(null);
  const idleTimer = useRef(null);
  const hintInterval = useRef(null);
  const [completedTasks, setCompletedTasks] = useState([]);


  // Hint messages for each view
  const taskHints = [
    "Want to vibe? Swipe for music! 🎵",
    "Music can boost productivity! 🎧",
    "Slide for your favorite tunes →"
  ];
  
  const musicHints = [
    "Time to get things done? Swipe for tasks 📝",
    "Tasks waiting? ← Swipe to check them",
    "Don't forget your to-dos! ←"
  ];

  const toggleView = () => {
    if (transitioning) return;
    setTransitioning(true);
    setTimeout(() => {
      setActiveView(prev => prev === 'tasks' ? 'music' : 'tasks');
      setTransitioning(false);
      // Reset hint timer when user interacts
      resetIdleTimer();
    }, 300);
  };

  const resetIdleTimer = () => {
    // Clear existing timers
    clearTimeout(idleTimer.current);
    clearInterval(hintInterval.current);
    setShowHint(false);
    
    // Set new timer (10 seconds of inactivity)
    idleTimer.current = setTimeout(() => {
      startHintCycle();
    }, 30000); // 10 seconds
  };

  const startHintCycle = () => {
    // Show first hint immediately
    showRandomHint();
    
    // Then cycle hints every 8 seconds
    hintInterval.current = setInterval(() => {
      showRandomHint();
    }, 8000);
  };

  const showRandomHint = () => {
    const hints = activeView === 'tasks' ? taskHints : musicHints;
    const randomHint = hints[Math.floor(Math.random() * hints.length)];
    
    setCurrentHint(randomHint);
    setShowHint(true);
    
    // Auto-hide after 4 seconds
    setTimeout(() => {
      setShowHint(false);
    }, 4000);
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    resetIdleTimer();
  };

  const handleTouchEnd = (e) => {
    if (e.target.closest('.taskTabsScroll')) return;
    if (touchStartX.current === null) return;
    
    touchEndX.current = e.changedTouches[0].clientX;
    const delta = touchStartX.current - touchEndX.current;

    if (Math.abs(delta) > 100) {
      const tray = document.querySelector('.task-tray-container');
      const isTrayMaximized = tray?.classList.contains('maximized');
      if (!isTrayMaximized) toggleView();
    }

    touchStartX.current = null;
    touchEndX.current = null;
  };

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        toggleView();
      }
    };
    
    window.addEventListener('keydown', handleKey);
    resetIdleTimer(); // Start the initial timer
    
    return () => {
      window.removeEventListener('keydown', handleKey);
      clearTimeout(idleTimer.current);
      clearInterval(hintInterval.current);
    };
  }, [activeView]);

  return (
    <div
      className="bottom-tray-switcher"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="tray-container">
        <div
          className="tray-wrapper task-view"
          style={{
            zIndex: activeView === 'tasks' ? 2 : 1,
            opacity: activeView === 'tasks' ? 1 : 0,
            pointerEvents: activeView === 'tasks' ? 'auto' : 'none',
            transition: 'opacity 0.3s ease',
            position: 'absolute',
            width: '100%',
            height: '100%',
          }}
        >
          <TaskTray {...props} />
        </div>

        <div
          className="tray-wrapper music-view"
          style={{
            zIndex: activeView === 'music' ? 2 : 1,
            opacity: activeView === 'music' ? 1 : 0,
            pointerEvents: activeView === 'music' ? 'auto' : 'none',
            transition: 'opacity 0.3s ease',
            position: 'absolute',
            width: '100%',
            height: '100%',
          }}
        >
          <MusicPlayer audioRef={audioRef} />
        </div>
      </div>

      {/* Hint message that fades in/out */}
      <div className={`hint-message ${showHint ? 'visible' : ''}`}>
        {currentHint}
      </div>

      {/* Hover zones for switching */}
      <div className="hover-zone left" onClick={toggleView}>
        {activeView !== 'music' && <div className="hover-label">Switch to Music ←</div>}
        {activeView !== 'tasks' && <div className="hover-label">→ Switch to Tasks</div>}
      </div>
      <div className="hover-zone right" onClick={toggleView}>
        {activeView !== 'music' && <div className="hover-label">Switch to Music ←</div>}
        {activeView !== 'tasks' && <div className="hover-label">→ Switch to Tasks</div>}
      </div>
    </div>
  );
}

export default BottomTray;