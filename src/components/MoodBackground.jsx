import { useEffect, useState, useRef } from 'react';
import './MoodBackground.css';

function MoodBackground({ weather, selectedBg, audioElement }) {
  const [currentBg, setCurrentBg] = useState('');
  const [nextBg, setNextBg] = useState('');
  const [fade, setFade] = useState(false);
  const [flashIntensity, setFlashIntensity] = useState(0);
  const [zoomClass, setZoomClass] = useState('unzoomed');

  // Audio analysis refs
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceNodeRef = useRef(null);
  const animationIdRef = useRef(null);
  const bassHistoryRef = useRef([]);
  const MAX_HISTORY = 5;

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


  
  // Audio analysis setup
  useEffect(() => {
    if (!audioElement) return;

    const setupAudioAnalysis = () => {
      try {
        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
        }

        if (!analyserRef.current) {
          analyserRef.current = audioContextRef.current.createAnalyser();
          analyserRef.current.fftSize = 64;
          analyserRef.current.smoothingTimeConstant = 0.5;
        }

        if (!sourceNodeRef.current) {
          sourceNodeRef.current = audioContextRef.current.createMediaElementSource(audioElement);
          sourceNodeRef.current.connect(analyserRef.current);
          analyserRef.current.connect(audioContextRef.current.destination);
        }

        const bufferLength = analyserRef.current.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const analyzeAudio = () => {
          analyserRef.current.getByteFrequencyData(dataArray);
          
          // Get bass frequencies (average of lowest 3 bins)
          const rawBass = (dataArray[0] + dataArray[1] + dataArray[2]) / 3;
          
          // Add to history for smoothing
          bassHistoryRef.current.push(rawBass);
          if (bassHistoryRef.current.length > MAX_HISTORY) {
            bassHistoryRef.current.shift();
          }
          
          // Calculate smoothed bass value
          const smoothedBass = bassHistoryRef.current.reduce((a, b) => a + b, 0) / bassHistoryRef.current.length;
          
          // Dynamic scaling based on recent values
          const dynamicMax = Math.max(150, ...bassHistoryRef.current);
          const normalizedBass = Math.min(smoothedBass / dynamicMax, 1.5);
          
          // Apply flash effect with easing
        // Apply flash effect with easing
if (normalizedBass > 0.1) {
  const intensity = Math.pow(normalizedBass, 2);
  setFlashIntensity(intensity * 0.7); // flash

  // 🔥 ADD ZOOM TRIGGER HERE
  if (intensity > 0.2) {
    setZoomClass('zoomed');
  } else {
    setZoomClass('unzoomed');
  }

} else {
  setFlashIntensity(0);
  setZoomClass('unzoomed');
}


          animationIdRef.current = requestAnimationFrame(analyzeAudio);
        };

        analyzeAudio();
      } catch (error) {
        console.error('Audio analysis error:', error);
      }
    };

    setupAudioAnalysis();

    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
  }, [audioElement]);

  useEffect(() => {
    const newBg = selectedBg || (
      getTimeBasedImages()[Math.floor(Math.random() * getTimeBasedImages().length)]
      + "?auto=format&fit=crop&w=1400&q=80"
    );

    setNextBg(newBg);
    setFade(true);

    const timeout = setTimeout(() => {
      setCurrentBg(newBg);
      setFade(false);
    }, 800);

    return () => clearTimeout(timeout);
  }, [selectedBg]);

  return (
    <>
      <div
        className="mood-bg bg-current"
        style={{ 
          backgroundImage: `url(${currentBg})`,
          opacity: 1 - (flashIntensity * 0.3) // Slightly dim background during flash
        }}
      />
      {fade && (
        <div
          className="mood-bg bg-fade"
          style={{ 
            backgroundImage: `url(${nextBg})`,
            opacity: 1 - (flashIntensity * 0.3)
          }}
        />
      )}
      {/* Flash overlay */}
      <div
        className="audio-flash-overlay"
        style={{
          opacity: flashIntensity,
          backgroundColor: `rgba(255, 255, 255, ${flashIntensity})`
        }}
      />
    </>
  );
}

export default MoodBackground;