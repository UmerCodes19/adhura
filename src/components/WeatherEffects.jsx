import { useEffect, useRef, useState } from 'react';
import './WeatherEffects.css';
import RainGlass from './RainGlass';

function WeatherEffects({ weather }) {
  const audioRef = useRef(null);
  const [visibleWeather, setVisibleWeather] = useState(weather.effect);

  useEffect(() => {
    if (!audioRef.current) return;

    if (weather.effect === 'rain' || weather.effect === 'wind' || weather.effect === 'thunder') {
      audioRef.current.play().catch(() => {});
    } else {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [weather.effect]);

  useEffect(() => {
    if (weather.effect === 'none') {
      setVisibleWeather('none');
      return;
    }
    
    if (weather.effect !== visibleWeather) {
      const timeout = setTimeout(() => setVisibleWeather(weather.effect), 500);
      return () => clearTimeout(timeout);
    }
  }, [weather.effect]);

  if (weather.effect === 'none' && visibleWeather === 'none') {
    return null;
  }

  return (
    <>
      <div className={`fog-blur-layer ${
        ['rain', 'fog', 'snow'].includes(weather.effect) ? 'blurred' : ''
      }`} />

      {/* Rain */}
      {(weather.effect === 'rain' || visibleWeather === 'rain') && (
        <div className={`weather-layer ${weather.effect === 'rain' ? 'fade-in' : 'fade-out'}`}>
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
      {(weather.effect === 'sun' || visibleWeather === 'sun') && (
        <div className={`weather-layer ${weather.effect === 'sun' ? 'fade-in' : 'fade-out'}`}>
          <div className="sunny-glow" />
          <div className="sun-rays">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="sun-ray" style={{ transform: `rotate(${i * 45}deg)` }} />
            ))}
          </div>
        </div>
      )}

      {/* Wind */}
      {(weather.effect === 'wind' || visibleWeather === 'wind') && (
        <div className={`weather-layer ${weather.effect === 'wind' ? 'fade-in' : 'fade-out'}`}>
          <div className="wind-overlay">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="wind-leaf"
                style={{
                  left: `${Math.random() * 100}%`,
                  animationDuration: `${5 + Math.random() * 5}s`,
                  animationDelay: `${Math.random() * 2}s`,
                  opacity: 0.3 + Math.random() * 0.3,
                  transform: `scale(${0.5 + Math.random() * 0.5})`
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Snow */}
      {(weather.effect === 'snow' || visibleWeather === 'snow') && (
        <div className={`weather-layer ${weather.effect === 'snow' ? 'fade-in' : 'fade-out'}`}>
          <div className="snow-overlay">
            {[...Array(80)].map((_, i) => (
              <div
                key={i}
                className="snowflake"
                style={{
                  left: `${Math.random() * 100}%`,
                  animationDuration: `${5 + Math.random() * 10}s`,
                  animationDelay: `${Math.random() * 5}s`,
                  opacity: 0.5 + Math.random() * 0.5,
                  transform: `scale(${0.5 + Math.random() * 0.5})`
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Fog */}
      {(weather.effect === 'fog' || visibleWeather === 'fog') && (
        <div className={`weather-layer ${weather.effect === 'fog' ? 'fade-in' : 'fade-out'}`}>
          <div className="fog-overlay">
            {[...Array(10)].map((_, i) => (
              <div
                key={i}
                className="fog-cloud"
                style={{
                  left: `${Math.random() * 100}%`,
                  animationDuration: `${30 + Math.random() * 30}s`,
                  animationDelay: `${Math.random() * 5}s`,
                  opacity: 0.2 + Math.random() * 0.2,
                  height: `${20 + Math.random() * 30}vh`,
                  width: `${30 + Math.random() * 40}vw`,
                }}
              />
            ))}
          </div>
        </div>
      )}



      {(weather.effect === 'cloudy' || visibleWeather === 'cloudy') && (
  <div className={`weather-layer ${weather.effect === 'cloudy' ? 'fade-in' : 'fade-out'}`}>
    <div className="cloudy-overlay">
      {[...Array(8)].map((_, i) => (
        <div
          key={i}
          className="cloud-puff"
          style={{
            left: `${Math.random() * 100}%`,
            animationDuration: `${20 + Math.random() * 20}s`,
            animationDelay: `${Math.random() * 5}s`,
            opacity: 0.2 + Math.random() * 0.2,
            height: `${20 + Math.random() * 30}vh`,
            width: `${30 + Math.random() * 40}vw`,
          }}
        />
      ))}
    </div>
  </div>
)}

    </>
  );
}

export default WeatherEffects;