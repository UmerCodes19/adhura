import './NavButton.css';
import { useState } from 'react';

function NavButton({ onTasksClick }) {
  const [hovered, setHovered] = useState(false);
  const [shattered, setShattered] = useState(false);

  const handleClick = () => {
    if (hovered) {
      setShattered(true);
      // After animation completes, navigate to tasks
      setTimeout(() => {
        onTasksClick();
        // Reset animation state
        setShattered(false);
        setHovered(false);
      }, 1000); // Match this duration with your CSS animation
    }
  };

  return (
    <div
      className={`split-button-container ${hovered ? 'joined' : ''} ${shattered ? 'shatter' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={handleClick}
    >
      <div className="split-piece left">adhure ko</div>
      <div className="split-piece right">pura karen?</div>

      {shattered &&
        [...Array(25)].map((_, i) => (
          <div key={i} className="shard" style={{ '--i': i }} />
        ))}
    </div>
  );
}

export default NavButton;