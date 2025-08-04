// src/components/WeatherDisplay.js
import React from 'react';
import './WeatherEffects.css';
export default function WeatherDisplay({ weather }) {
  const getWeatherIcon = () => {
  switch(weather.effect) {
    case 'rain': return '🌧️';
    case 'sun': return '☀️';
    case 'wind': return '🌬️';
    case 'fog': return '🌫️';
    case 'cloudy': return '☁️';
    case 'snow': return '❄️';
    default: return '☁️';
  }
};


  const getWeatherText = () => {
  switch (weather.effect) {
    case 'rain': return 'Rainy';
    case 'sun': return 'Sunny';
    case 'wind': return 'Windy';
    case 'fog': return 'Foggy';
    case 'cloudy': return 'Cloudy';
    case 'snow': return 'Snowy';
    default: return 'Clear';
  }
};


  return (
    <div className="weather-display">
      <span className="weather-icon">{getWeatherIcon()}</span>
      <div className="weather-info">
        <span className="weather-text">{getWeatherText()}</span>
        <span className="location-text">{weather.location}</span>
        {weather.temperature !== null && (
          <span className="temperature">{Math.round(weather.temperature)}°C</span>
        )}
      </div>
    </div>
  );
}