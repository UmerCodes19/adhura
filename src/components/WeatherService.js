// src/services/weatherService.js
export async function getCurrentWeather(latitude, longitude) {
  try {
    // Reverse geocoding using OpenStreetMap's Nominatim API
    const locationResponse = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
    );
    const locationData = await locationResponse.json();
    const locationName = locationData.address?.city || locationData.address?.town || locationData.address?.village || "Your Location";

    // Fetch weather data
    const weatherResponse = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
    );
    const weatherData = await weatherResponse.json();

    return {
      location: locationName,
      weatherCode: weatherData.current_weather?.weathercode,
      temperature: weatherData.current_weather?.temperature
    };
  } catch (error) {
    console.error("Error fetching weather:", error);
    return null;
  }
}


export function interpretWeather(weatherData) {
  if (!weatherData) return { effect: 'none', location: 'Unknown' };

  const weatherCode = weatherData.weatherCode;
  let effect = 'none';

  if (weatherCode >= 51 && weatherCode <= 67) effect = 'rain';           // Drizzle/rain
  else if (weatherCode >= 71 && weatherCode <= 77) effect = 'snow';      // Snow
  else if (weatherCode >= 80 && weatherCode <= 82) effect = 'rain';      // Rain showers
  else if (weatherCode >= 85 && weatherCode <= 86) effect = 'snow';      // Snow showers
  else if (weatherCode === 0 || weatherCode === 1) effect = 'sun';       // Clear
  else if (weatherCode === 2 || weatherCode === 3) effect = 'cloudy';    // Partly/fully cloudy
  else if (weatherCode >= 45 && weatherCode <= 48) effect = 'fog';       // Fog

  return {
    effect,
    location: weatherData.location,
    temperature: weatherData.temperature
  };
}
