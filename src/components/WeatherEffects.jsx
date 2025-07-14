import { useEffect, useRef, useState } from 'react';
import './WeatherEffects.css';
import RainGlass from './RainGlass';

function WeatherEffects({ weather }) {
  const audioRef = useRef(null);
  const [visibleWeather, setVisibleWeather] = useState(weather);

  useEffect(() => {
    if (!audioRef.current) return;

    if (weather === 'rain' || weather === 'wind') {
      audioRef.current.play().catch(() => {});
    } else {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [weather]);

  useEffect(() => {
    // Wait before unmounting previous weather
    if (weather !== visibleWeather) {
      const timeout = setTimeout(() => setVisibleWeather(weather), 500); // delay unmount
      return () => clearTimeout(timeout);
    }
  }, [weather]);

  return (
    <>
      <div className={`fog-blur-layer ${weather === 'rain' ? 'blurred' : ''}`} />

      {/* Rain */}
      {(weather === 'rain' || visibleWeather === 'rain') && (
        <div className={`weather-layer ${weather === 'rain' ? 'fade-in' : 'fade-out'}`}>
          <RainGlass />
          <div className="rain-overlay">
            {[...Array(100)].map((_, i) => (
              <div
                key={i}
                className="raindrop"
                style={{
                  left: `${Math.random() * 100}%`,
                  animationDuration: `${0.5 + Math.random()}s`,
                  animationDelay: `${Math.random() * 2}s`,
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Sun */}
      {(weather === 'sun' || visibleWeather === 'sun') && (
        <div className={`weather-layer ${weather === 'sun' ? 'fade-in' : 'fade-out'}`}>
          <div className="sunny-glow" />
        </div>
      )}

      {/* Wind */}
      {(weather === 'wind' || visibleWeather === 'wind') && (
        <div className={`weather-layer ${weather === 'wind' ? 'fade-in' : 'fade-out'}`}>
          <div className="wind-overlay">
            {[...Array(30)].map((_, i) => (
              <div
                key={i}
                className="wind-leaf"
                style={{
                  left: `${Math.random() * 100}%`,
                  animationDuration: `${5 + Math.random() * 5}s`,
                  animationDelay: `${Math.random() * 2}s`,
                }}
              />
            ))}
          </div>
        </div>
      )}

      <audio ref={audioRef} loop>
        <source
          src={
            weather === 'rain'
              ? '/sounds/rain.mp3'
              : weather === 'wind'
              ? '/sounds/wind.mp3'
              : ''
          }
          type="audio/mpeg"
        />
      </audio>
    </>
  );
}

export default WeatherEffects;
