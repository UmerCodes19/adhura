// components/Test.js
import { useEffect, useRef } from 'react';

export default function Test({ audioElement }) {
  const canvasRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceNodeRef = useRef(null);
  const animationIdRef = useRef(null);

  useEffect(() => {
    if (!audioElement) return;

    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }

      if (!analyserRef.current) {
        analyserRef.current = audioContextRef.current.createAnalyser();
        analyserRef.current.fftSize = 256;
      }

      if (!sourceNodeRef.current) {
        sourceNodeRef.current = audioContextRef.current.createMediaElementSource(audioElement);
        sourceNodeRef.current.connect(analyserRef.current);
        analyserRef.current.connect(audioContextRef.current.destination);
      }

      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const bufferLength = analyserRef.current.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const animate = () => {
        analyserRef.current.getByteFrequencyData(dataArray);
        const bass = dataArray[0]; // Lowest frequency bin

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = `rgba(255, 255, 255, ${bass / 255})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        animationIdRef.current = requestAnimationFrame(animate);
      };

      animate();

      return () => {
        cancelAnimationFrame(animationIdRef.current);
        if (sourceNodeRef.current) {
          sourceNodeRef.current.disconnect();
        }
      };
    } catch (error) {
      console.error('Visualizer error:', error);
    }
  }, [audioElement]);

  return (
    <canvas
      ref={canvasRef}
      width={window.innerWidth}
      height={window.innerHeight}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: -1, // This ensures it stays behind everything
        pointerEvents: 'none',
        width: '100%',
        height: '100%',
      }}
    />
  );
}