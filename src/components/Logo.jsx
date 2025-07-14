import { useState } from 'react';
import './Logo.css';
import logo from '../assets/logos/7-removebg-preview.png';

function Logo() {
  const [isSplit, setIsSplit] = useState(false);

  const handleClick = () => {
    setIsSplit(true);
    setTimeout(() => setIsSplit(false), 600); // match animation duration
  };

  return (
    <div
      className={`logo-container ${isSplit ? 'split' : ''}`}
      onClick={handleClick}
    >
      <img src={logo} alt="Logo" />
    </div>
  );
}

export default Logo;
