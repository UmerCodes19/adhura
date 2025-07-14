import { useEffect, useState } from 'react';
import './SplashScreen.css';

function SplashScreen({ onFinish }) {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    // Trigger animation after slight delay
    const entryTimeout = setTimeout(() => setAnimate(true), 300);

    // End splash after animation
    const exitTimeout = setTimeout(() => {
      onFinish(); // Notify parent to hide splash
    }, 3000); // Match this to animation duration

    return () => {
      clearTimeout(entryTimeout);
      clearTimeout(exitTimeout);
    };
  }, [onFinish]);

  return (
    <div className={`splash-container ${animate ? 'animate' : ''}`}>
      <div className="splash-half left-half">
        <div className="glass-text">Your App</div>
      </div>
      <div className="splash-half right-half">
        <div className="glass-text">“Welcome to your world”</div>
      </div>
    </div>
  );
}

export default SplashScreen;
