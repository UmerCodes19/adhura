import { useState, useRef, useEffect } from 'react';
import TaskTray from './TaskTray';
import MusicPlayer from './MusicPlayer';
import './BottomTray.css';

function BottomTray({ audioRef, ...props }) { // Destructure audioRef from props
  const [activeView, setActiveView] = useState('tasks');
  const [transitioning, setTransitioning] = useState(false);
  const [prevView, setPrevView] = useState(null);
  const touchStartX = useRef(null);
const touchEndX = useRef(null); // ADD THIS

  

  const handleSwitch = (view) => {
    if (view === activeView || transitioning) return;
    setPrevView(activeView);
    setTransitioning(true);
    setTimeout(() => {
      setActiveView(view);
      setTransitioning(false);
    }, 300);
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
  // If the swipe started from TaskTabs area → ignore
  if (e.target.closest('.taskTabsScroll')) return;

  if (touchStartX.current === null) return;
  touchEndX.current = e.changedTouches[0].clientX;
  const delta = touchStartX.current - touchEndX.current;

  if (Math.abs(delta) > 50) {
  const tray = document.querySelector('.task-tray-container');
  const isTrayMaximized = tray?.classList.contains('maximized');

  if (isTrayMaximized) return; // ✅ block swipe when maximized

  if (delta > 0) handleSwitch("music");   // Swipe left
  else handleSwitch("tasks");             // Swipe right
}


  touchStartX.current = null;
  touchEndX.current = null;
};


  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'ArrowLeft') handleSwitch('music');
      if (e.key === 'ArrowRight') handleSwitch('tasks');
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeView]);

  return (
    <div
      className="bottom-tray-switcher"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="tray-container">
        <div className={`tray-wrapper ${transitioning ? 'fade-out' : 'fade-in'}`}>
<>
  <div style={{ display: activeView === 'tasks' ? 'block' : 'none' }}>
    <TaskTray {...props} />
  </div>
  <div style={{ display: activeView === 'music' ? 'block' : 'none' }}>
              <MusicPlayer audioRef={audioRef} /> {/* Pass audioRef to MusicPlayer */}
  </div>
</>
        </div>

        {transitioning && (
          <div className="tray-wrapper fade-out absolute">
            {prevView === 'tasks' ? <TaskTray {...props} /> : <MusicPlayer />}
          </div>
        )}
      </div>

      {/* Hover zones (visible only on hover) */}
      <div
        className="hover-zone left"
        onClick={() => handleSwitch('music')}
      >
        {activeView !== 'music' && <div className="hover-label">Switch to Music ←</div>}
      </div>
      <div
        className="hover-zone right"
        onClick={() => handleSwitch('tasks')}
      >
        {activeView !== 'tasks' && <div className="hover-label">→ Switch to Tasks</div>}
      </div>
    </div>
  );
}

export default BottomTray;
