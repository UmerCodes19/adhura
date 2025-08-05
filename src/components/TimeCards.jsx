import { useState, useEffect, useRef } from 'react';
import './TimeCards.css';

function TimeCards() {
  const [time, setTime] = useState(new Date());
  const prevTime = useRef({
    hours: null,
    minutes: null,
    seconds: null,
    milliseconds: null
  });

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 100);
    return () => clearInterval(timer);
  }, []);

  const format = (value) => String(value).padStart(2, '0');

  // Check if time units have changed
  const hours = time.getHours() % 12 || 12;
  const minutes = time.getMinutes();
  const seconds = time.getSeconds();
  const milliseconds = time.getMilliseconds();

  const hoursChanged = hours !== prevTime.current.hours;
  const minutesChanged = minutes !== prevTime.current.minutes;
  const secondsChanged = seconds !== prevTime.current.seconds;
  const msChanged = Math.floor(milliseconds / 100) !== Math.floor((prevTime.current.milliseconds || 0) / 100);

  // Update previous time
  useEffect(() => {
    prevTime.current = { hours, minutes, seconds, milliseconds };
  }, [hours, minutes, seconds, milliseconds]);

  return (
    <div className="time-cards">
      <div className={`time-card hours ${hoursChanged ? 'flip' : ''}`}>
        <label>Hours</label>
        <div className="card-inner">
          <div className="card-front">{format(prevTime.current.hours || hours)}</div>
          <div className="card-back">{format(hours)}</div>
        </div>
      </div>
      <div className="time-separator">:</div>
      <div className={`time-card minutes ${minutesChanged ? 'flip' : ''}`}>
        <label>Minutes</label>
        <div className="card-inner">
          <div className="card-front">{format(prevTime.current.minutes || minutes)}</div>
          <div className="card-back">{format(minutes)}</div>
        </div>
      </div>
      <div className="time-separator">:</div>
      <div className={`time-card seconds ${secondsChanged ? 'flip' : ''}`}>
        <label>Seconds</label>
        <div className="card-inner">
          <div className="card-front">{format(prevTime.current.seconds || seconds)}</div>
          <div className="card-back">{format(seconds)}</div>
        </div>
      </div>
      <div className="time-separator">.</div>
      <div className={`time-card milliseconds ${msChanged ? 'flip' : ''}`}>
        <label>ms</label>
        <div className="card-inner">
          <div className="card-front">{String(prevTime.current.milliseconds || milliseconds).padStart(3, '0').slice(0, 1)}</div>
          <div className="card-back">{String(milliseconds).padStart(3, '0').slice(0, 1)}</div>
        </div>
      </div>
    </div>
  );
}

export default TimeCards;