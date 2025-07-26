import { useEffect, useState, useRef } from 'react';
import './MoodBackground.css';
import morning from '../assets/wallpapers/morning2.jpeg';
import afternoon from '../assets/wallpapers/afternoon2.jpeg';
import evening from '../assets/wallpapers/evening2.jpeg';
import night from '../assets/wallpapers/night.jpeg';



function MoodBackground({ weather, selectedBg, audioElement,visualizerSettings }) {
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
  const [hueShift, setHueShift] = useState(0);
  // Expose refs globally so MusicPlayer can reset them
window.visualizerRefs = {
  peakHistoryRef,
  currentPeakRef,
  dynamicRangeRef
};



  

 // Simplified default wallpapers (4 optimized images)
  const defaultWallpapers = {
  morning,
  afternoon,
  evening,
  night
};

  const getDefaultWallpaper = () => {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 12) return defaultWallpapers.morning;
  if (hour >= 12 && hour < 18) return defaultWallpapers.afternoon;
  if (hour >= 18 && hour < 22) return defaultWallpapers.evening;
  return defaultWallpapers.night;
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
          analyserRef.current.fftSize = 1024; // Increased for better frequency resolution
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

          const trebleBins = dataArray.slice(60); // Treble range: 1032Hz+
const trebleEnergy = trebleBins.reduce((a, b) => a + b, 0) / trebleBins.length;
// Normalize treble energy (0 to 100 range roughly)
const trebleNormalized = Math.min(trebleEnergy / 100, 1);
const targetHue = trebleNormalized * 90; // Max hue shift = 90 degrees
setHueShift(prev => prev * 0.85 + targetHue * 0.15); // Smooth transition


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
const combinedEnergy = (bassEnergy * 0.7) + (lowMidEnergy * 0.2) + (midEnergy * 0.05) + (rms * 0.1);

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
          // Require a clear *spike* in bass energy
const bassAvg = (bassEnergy + lowMidEnergy) / 2;
const isBassBeat = bassEnergy > (bassAvg + 10); // ⬅️ 10–15 is good start

// Add this helper function at the top of the file (outside any function)
const lerp = (start, end, amt) => start + (end - start) * amt;


let targetFlash = 0;
let targetZoom = 1;

if (isVolumeSufficient && isBassBeat) {
  if (isStrongBeat) {
    targetFlash = intensity * 0.7;
    targetZoom = 1 + (intensity * 0.15);
    currentPeakRef.current = intensity;
  } else if (isBeat) {
    targetFlash = intensity * 0.4;
    targetZoom = 1 + (intensity * 0.08);
    currentPeakRef.current = intensity * 0.7;
  } else {
    currentPeakRef.current *= 0.85;
    targetFlash = currentPeakRef.current * 0.2;
    targetZoom = 1 + (currentPeakRef.current * 0.03);
  }
} else {
  currentPeakRef.current *= 0.9;
  targetFlash = currentPeakRef.current * 0.2;
  targetZoom = 1 + (currentPeakRef.current * 0.02);
}

// ⬇️ Apply smooth transitions (instead of jumping)
setFlashIntensity(prev => lerp(prev, targetFlash, 0.1));
setZoomScale(prev => lerp(prev, targetZoom, 0.08));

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
            setCurrentBg(getDefaultWallpaper());

    }
  }, [selectedBg]);

 // In MoodBackground.js - Update the return statement
return (
  <>
    <div
      className="mood-bg bg-current"
      style={{ 
        backgroundImage: `url(${currentBg})`,
        opacity: visualizerSettings.flashEnabled ? 1 - (flashIntensity * 0.3) : 1,
        transform: visualizerSettings.zoomEnabled ? `scale(${zoomScale})` : 'scale(1)',
        filter: `
          brightness(${visualizerSettings.flashEnabled ? 1 - (flashIntensity * 0.2) : 1})
          ${visualizerSettings.hueEnabled ? `hue-rotate(${hueShift}deg)` : ''}
        `
      }}
    />
    {fade && (
      <div
        className="mood-bg bg-fade"
        style={{ 
          backgroundImage: `url(${nextBg})`,
          opacity: visualizerSettings.flashEnabled ? 1 - (flashIntensity * 0.3) : 1,
          transform: visualizerSettings.zoomEnabled ? `scale(${zoomScale})` : 'scale(1)',
          filter: `
            brightness(${visualizerSettings.flashEnabled ? 1 - (flashIntensity * 0.2) : 1})
            ${visualizerSettings.hueEnabled ? `hue-rotate(${hueShift}deg)` : ''}
          `
        }}
      />
    )}
    {visualizerSettings.flashEnabled && (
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
    )}
  </>
);
}

export default MoodBackground;