import { useEffect, useState, useRef } from 'react';
import './MoodBackground.css';

function MoodBackground({ weather, selectedBg, audioElement }) {
  const [currentBg, setCurrentBg] = useState('');
  const [nextBg, setNextBg] = useState('');
  const [fade, setFade] = useState(false);
  const [flashIntensity, setFlashIntensity] = useState(0);
  const [zoomScale, setZoomScale] = useState(1); // Changed from zoomClass to zoomScale

  // Audio analysis refs
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceNodeRef = useRef(null);
  const animationIdRef = useRef(null);
  const bassHistoryRef = useRef([]);
   const MAX_HISTORY = 50; // Increased for better dynamic range
  const peakHistoryRef = useRef([]);
  const MAX_PEAK_HISTORY = 25;
  const currentPeakRef = useRef(0);
  const dynamicRangeRef = useRef(50); // Initial dynamic range


  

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

        if (audioContextRef.current.state === 'suspended') {
          audioContextRef.current.resume().catch(err => {
            console.error('Failed to resume audio context:', err);
          });
        }

        if (!analyserRef.current) {
          analyserRef.current = audioContextRef.current.createAnalyser();
          analyserRef.current.fftSize = 256; // Increased for better frequency resolution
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

          // Focus on lower frequencies (0-5) for better bass detection
          const bassRange = dataArray.slice(0, 8);
          const rawBass = bassRange.reduce((sum, value) => sum + value, 0) / bassRange.length;



          // Track peaks and dynamic range
          peakHistoryRef.current.push(rawBass);
          if (peakHistoryRef.current.length > MAX_PEAK_HISTORY) {
            peakHistoryRef.current.shift();
          }
          
          const currentMax = Math.max(...peakHistoryRef.current);
          const currentMin = Math.min(...peakHistoryRef.current);
          dynamicRangeRef.current = Math.max(40, currentMax - currentMin); // Ensure minimum range

          // Adaptive threshold based on recent peaks
          const threshold = currentMin + (dynamicRangeRef.current * 0.3);
          const isBeat = rawBass > threshold;

          bassHistoryRef.current.push(rawBass);
          if (bassHistoryRef.current.length > MAX_HISTORY) {
            bassHistoryRef.current.shift();
          }

          // Calculate intensity with more dynamic response
          const normalizedBass = Math.min((rawBass - currentMin) / dynamicRangeRef.current, 1.5);
          const intensity = Math.pow(normalizedBass, 2.5); // More dramatic curve

          if (isBeat) {
            // Flash effect - more pronounced on strong beats
            setFlashIntensity(intensity * 0.8);
            
            // Zoom effect - more dynamic scaling
            const targetZoom = 1 + (intensity * 0.25); // Increased zoom range
            setZoomScale(targetZoom);
            
            // Store current peak for decay reference
            currentPeakRef.current = intensity;
          } else {
            // Smooth decay when no beat is detected
            const decayFactor = 0.92; // Slower decay
            currentPeakRef.current *= decayFactor;
            
            setFlashIntensity(currentPeakRef.current * 0.3);
            setZoomScale(1 + (currentPeakRef.current * 0.1));
          }

          animationIdRef.current = requestAnimationFrame(analyzeAudio);
        };

        animationIdRef.current = requestAnimationFrame(analyzeAudio);

      } catch (error) {
        console.error('Audio analysis error:', error);
      }
    };

    // Set up event listeners to handle audio play/pause
    const handlePlay = () => {
      if (audioContextRef.current?.state === 'suspended') {
        audioContextRef.current.resume().catch(err => {
          console.error('Failed to resume audio context:', err);
        });
      }
      setupAudioAnalysis();
    };

    const handlePause = () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
        animationIdRef.current = null;
      }
    };

    audioElement.addEventListener('play', handlePlay);
    audioElement.addEventListener('pause', handlePause);

    // Initial setup if audio is already playing
    if (!audioElement.paused) {
      setupAudioAnalysis();
    }

    return () => {
      audioElement.removeEventListener('play', handlePlay);
      audioElement.removeEventListener('pause', handlePause);
      
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      
      // Clean up audio nodes when component unmounts
      if (sourceNodeRef.current) {
        sourceNodeRef.current.disconnect();
        sourceNodeRef.current = null;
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
          opacity: 1 - (flashIntensity * 0.3),
          transform: `scale(${zoomScale})`,
          filter: `brightness(${1 - (flashIntensity * 0.2)})`
        }}
      />
      {fade && (
        <div
          className="mood-bg bg-fade"
          style={{ 
            backgroundImage: `url(${nextBg})`,
            opacity: 1 - (flashIntensity * 0.3),
            transform: `scale(${zoomScale})`,
            filter: `brightness(${1 - (flashIntensity * 0.2)})`
          }}
        />
      )}
      <div
        className="audio-flash-overlay"
        style={{
          opacity: flashIntensity,
          background: `radial-gradient(circle at center, 
            rgba(255, 255, 255, ${Math.min(flashIntensity * 1.2, 0.9)}) 0%, 
            rgba(255, 255, 255, 0) 80%)`,
          transition: `opacity ${50 + (flashIntensity * 30)}ms ease-out`
        }}
      />
    </>
  );
}

export default MoodBackground;