import { useRef, useEffect } from 'react';
import './RainGlass.css';

function RainGlass() {
  const canvasRef = useRef(null);
  let fogAlpha = 0.0039; // Low opacity

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Fill with initial fog
    ctx.fillStyle = `rgba(255,255,255,${fogAlpha})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Wipe under cursor
    const drawWipe = (x, y) => {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, 40, 0, Math.PI * 2); // finger wipe radius
      ctx.fillStyle = 'rgba(0,0,0,1)'; // fully clear
      ctx.fill();
    };

    const preventDefault = (e) => e.preventDefault();


   const handleDraw = (e) => {
  const rect = canvas.getBoundingClientRect();
  let x, y;

  if (e.touches) {
    // Mobile / Touch input
    const touch = e.touches[0];
    x = touch.clientX - rect.left;
    y = touch.clientY - rect.top;
  } else {
    // Desktop / Mouse input
    x = e.clientX - rect.left;
    y = e.clientY - rect.top;
  }

  drawWipe(x, y);
};


    // Smooth fog regrowth
    const fogInterval = setInterval(() => {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = `rgba(255,255,255,${fogAlpha})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }, 300);

canvas.addEventListener('mousemove', handleDraw);
canvas.addEventListener('touchmove', handleDraw, { passive: false });
canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });

    return () => {
canvas.removeEventListener('mousemove', handleDraw);
canvas.removeEventListener('touchmove', handleDraw);
canvas.removeEventListener('touchstart', preventDefault);

      clearInterval(fogInterval);
    };
  }, []);

  return <canvas ref={canvasRef} className="rain-glass-canvas" />;
}

export default RainGlass;
