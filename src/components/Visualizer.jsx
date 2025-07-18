import React, { useEffect, useRef } from 'react';

export default function Visualizer({ audioElement }) {
  const canvasRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceNodeRef = useRef(null);
  const animationIdRef = useRef(null);
  
  // For smoothing the bass values
  const bassHistoryRef = useRef([]);
  const MAX_HISTORY = 5;

  useEffect(() => {
    if (!audioElement) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    try {
      // Audio context setup
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }

      // Improved analyzer setup
      if (!analyserRef.current) {
        analyserRef.current = audioContextRef.current.createAnalyser();
        analyserRef.current.fftSize = 64; // Smaller FFT for faster response
        analyserRef.current.smoothingTimeConstant = 0.5; // Smooth transitions
      }

      // Audio node connections
      if (!sourceNodeRef.current) {
        sourceNodeRef.current = audioContextRef.current.createMediaElementSource(audioElement);
        sourceNodeRef.current.connect(analyserRef.current);
        analyserRef.current.connect(audioContextRef.current.destination);
      }

      const bufferLength = analyserRef.current.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const animate = () => {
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
        const normalizedBass = Math.min(smoothedBass / dynamicMax, 1.5); // Allow values > 1 for brighter flashes
        
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Apply flash effect with easing
        if (normalizedBass > 0.1) { // Threshold to prevent tiny flashes
          const intensity = Math.pow(normalizedBass, 2); // Quadratic easing for more natural feel
          
          // Create gradient for more natural light effect
          const gradient = ctx.createRadialGradient(
            canvas.width/2, canvas.height/2, 0,
            canvas.width/2, canvas.height/2, Math.max(canvas.width, canvas.height)/2
          );
          gradient.addColorStop(0, `rgba(255, 255, 255, ${intensity})`);
          gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
          
          ctx.fillStyle = gradient;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        animationIdRef.current = requestAnimationFrame(animate);
      };

      animate();

      return () => {
        cancelAnimationFrame(animationIdRef.current);
        window.removeEventListener('resize', resizeCanvas);
      };
    } catch (error) {
      console.error('Visualizer error:', error);
    }
  }, [audioElement]);

  return (
    <canvas 
      ref={canvasRef}
      className="visualizer-canvas"
    
    />
  );
}