import React, { useState, useRef } from 'react';
import './Logo.css';
import { motion } from 'framer-motion';

export default function Logo() {
  const [coords, setCoords] = useState({ x: '50%', y: '50%' });
  const logoRef = useRef(null);

  const handleMouseMove = (e) => {
    const bounds = logoRef.current.getBoundingClientRect();
    const x = ((e.clientX - bounds.left) / bounds.width) * 100;
    const y = ((e.clientY - bounds.top) / bounds.height) * 100;
    setCoords({ x: `${x}%`, y: `${y}%` });
    logoRef.current.style.setProperty('--x', coords.x);
    logoRef.current.style.setProperty('--y', coords.y);
  };

  return (
    <motion.div
      className="logo-container"
      onMouseMove={handleMouseMove}
      ref={logoRef}
    >
      <motion.h1
  className="logo-text"
  initial={{ opacity: 0, y: -20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.8, ease: 'easeOut' }}
>
  {"adhura".split("").map((letter, index) => (
    <span key={index} className="logo-letter">{letter}</span>
  ))}
</motion.h1>


    </motion.div>
  );
}
