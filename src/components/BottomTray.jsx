import { useState, useRef, useEffect } from 'react';
import TaskTray from './TaskTray';
import MusicPlayer from './MusicPlayer';
import './BottomTray.css';

function BottomTray(props) {
  const [activeView, setActiveView] = useState('tasks');
  const [transitioning, setTransitioning] = useState(false);
  const [prevView, setPrevView] = useState(null);
  const touchStartX = useRef(null);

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
    if (touchStartX.current === null) return;
    const delta = touchStartX.current - touchEndX.current;
const threshold = 80; // minimum px to count as a swipe

if (Math.abs(delta) >= threshold) {
  if (delta > 0) {
    setViewMode("music"); // left swipe
  } else {
    setViewMode("tasks"); // right swipe
  }
}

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
          {activeView === 'tasks' ? <TaskTray {...props} /> : <MusicPlayer />}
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
