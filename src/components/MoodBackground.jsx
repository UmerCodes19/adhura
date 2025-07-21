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
          const analyser = analyserRef.current;
          if (!analyser) return;

          // Get frequency domain data
          const bufferLength = analyser.frequencyBinCount;
          const dataArray = new Uint8Array(bufferLength);
          analyser.getByteFrequencyData(dataArray);

          // 1. Define frequency ranges more precisely
          const bassBins = dataArray.slice(0, 10);  // Lower bass range (0-172Hz for 44.1kHz sample rate)
          const lowMidBins = dataArray.slice(10, 30); // 172-516Hz
          const midBins = dataArray.slice(30, 60); // 516-1032Hz
          
          // Calculate energies
          const bassEnergy = bassBins.reduce((a, b) => a + b, 0) / bassBins.length;
          const lowMidEnergy = lowMidBins.reduce((a, b) => a + b, 0) / lowMidBins.length;
          const midEnergy = midBins.reduce((a, b) => a + b, 0) / midBins.length;

          // 2. Time-domain analysis with debounce
          const timeData = new Uint8Array(analyser.fftSize);
          analyser.getByteTimeDomainData(timeData);
          let sum = 0;
          for (let i = 0; i < timeData.length; i++) {
            const centered = timeData[i] - 128;
            sum += centered * centered;
          }
          const rms = Math.sqrt(sum / timeData.length) * 60;

          // 3. Weighted energy combination favoring bass but requiring mids
          const combinedEnergy = (bassEnergy * 0.6) + (lowMidEnergy * 0.3) + (midEnergy * 0.1) + (rms * 0.2);

          // 4. Improved dynamic range tracking with longer history
          peakHistoryRef.current.push(combinedEnergy);
          if (peakHistoryRef.current.length > MAX_PEAK_HISTORY) {
            peakHistoryRef.current.shift();
          }

          const currentMax = Math.max(...peakHistoryRef.current);
          const currentMin = Math.min(...peakHistoryRef.current);
          const currentAvg = peakHistoryRef.current.reduce((a, b) => a + b, 0) / peakHistoryRef.current.length;
          
          // Only update dynamic range if we have enough history
          if (peakHistoryRef.current.length >= MAX_PEAK_HISTORY / 2) {
            dynamicRangeRef.current = Math.max(30, currentMax - currentMin);
          }

          // 5. More sophisticated beat detection
          const threshold = currentAvg + (dynamicRangeRef.current * 0.15);
          const isStrongBeat = combinedEnergy > (currentAvg + dynamicRangeRef.current * 0.35);
          const isBeat = combinedEnergy > threshold;

          // 6. Require minimum volume before reacting
          const isVolumeSufficient = currentAvg > 20;

          // 7. Normalize intensity with smoothing
          let normalized = 0;
          if (dynamicRangeRef.current > 0 && isVolumeSufficient) {
            normalized = Math.min((combinedEnergy - currentMin) / dynamicRangeRef.current, 1.2);
          }
          
          // Apply non-linear scaling with damping
          let intensity = 0;
          if (isStrongBeat) {
            intensity = Math.pow(normalized, 2.2) * 0.9;
          } else if (isBeat) {
            intensity = Math.pow(normalized, 1.8) * 0.6;
          }

          // 8. Visual effects with damping
          if (isVolumeSufficient) {
            if (isStrongBeat) {
              setFlashIntensity(intensity * 0.7);
              setZoomScale(1 + (intensity * 0.15)); // Reduced zoom effect
              currentPeakRef.current = intensity;
            } else if (isBeat) {
              setFlashIntensity(intensity * 0.4);
              setZoomScale(1 + (intensity * 0.08));
              currentPeakRef.current = intensity * 0.7;
            } else {
              // Gentle decay when no beat
              currentPeakRef.current *= 0.85;
              setFlashIntensity(currentPeakRef.current * 0.2);
              setZoomScale(1 + (currentPeakRef.current * 0.03));
            }
          } else {
            // Reset effects when volume is too low
            currentPeakRef.current = 0;
            setFlashIntensity(0);
            setZoomScale(1);
          }

          // Loop again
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
    if (selectedBg) {
      setNextBg(selectedBg);
      setFade(true);
      const timeout = setTimeout(() => {
        setCurrentBg(selectedBg);
        setFade(false);
      }, 800);
      return () => clearTimeout(timeout);
    } else {
      // Fall back to default if no selectedBg
      const defaultBg = getTimeBasedImages()[0] + "?auto=format&fit=crop&w=1400&q=80";
      setCurrentBg(defaultBg);
    }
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