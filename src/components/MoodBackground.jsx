import { useEffect, useState } from 'react';
import './MoodBackground.css'; // keep styles here

function MoodBackground({ weather, selectedBg }) {
  const [currentBg, setCurrentBg] = useState('');
  const [nextBg, setNextBg] = useState('');
  const [fade, setFade] = useState(false);

  const getTimeBasedImages = () => {
    const hour = new Date().getHours();
    if (hour >= 6 && hour < 12) {
      return [
        "https://images.unsplash.com/photo-1494475673543-6b5a0c045438",
        "https://images.unsplash.com/photo-1470770903676-69b98201ea1c",
        "https://images.unsplash.com/photo-1524504388940-b1c1722653e1"
      ];
    } else if (hour >= 12 && hour < 18) {
      return [
        "https://images.unsplash.com/photo-1499955085172-a104c9463ece",
        "https://images.unsplash.com/photo-1506744038136-46273834b3fb",
        "https://images.unsplash.com/photo-1586190848861-99aa4a171e90"
      ];
    } else if (hour >= 18 && hour < 20) {
      return [
        "https://images.unsplash.com/photo-1519681393784-d120267933ba",
        "https://images.unsplash.com/photo-1470770841072-f978cf4d019e",
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e"
      ];
    } else {
      return [
        "https://images.unsplash.com/photo-1504384308090-c894fdcc538d",
        "https://images.unsplash.com/photo-1511739001486-6bfe10ce785f"
      ];
    }
  };

  useEffect(() => {
    const newBg = selectedBg || (
      getTimeBasedImages()[Math.floor(Math.random() * getTimeBasedImages().length)]
      + "?auto=format&fit=crop&w=1400&q=80"
    );

    console.log("Switching to background:", newBg);
    setNextBg(newBg);
    setFade(true); // start crossfade

    const timeout = setTimeout(() => {
      setCurrentBg(newBg); // update main background after fade
      setFade(false);      // reset fade
    }, 800); // must match transition time

    return () => clearTimeout(timeout);
  }, [selectedBg]);

  return (
    <>
      <div
        className="mood-bg bg-current"
        style={{ backgroundImage: `url(${currentBg})` }}
      />
      {fade && (
        <div
          className="mood-bg bg-fade"
          style={{ backgroundImage: `url(${nextBg})` }}
        />
      )}
    </>
  );
}

export default MoodBackground;
