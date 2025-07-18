import { useState, useEffect, useRef } from 'react';
import './MusicPlayer.css';
import Visualizer from './Visualizer';


function MusicPlayer({ audioRef }) {
  const [playlist, setPlaylist] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [volume, setVolume] = useState(0.6);
  const [isMinimized, setIsMinimized] = useState(false);
  const fileInputRef = useRef(null);
  const [isAudioReady, setIsAudioReady] = useState(false);

  

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('playlist') || '[]');
    setPlaylist(stored);
  }, []);

  useEffect(() => {
    localStorage.setItem('playlist', JSON.stringify(playlist));
  }, [playlist]);

  useEffect(() => {
    const interval = setInterval(() => {
      const audio = audioRef.current;
      if (audio && audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    }, 500);
    return () => clearInterval(interval);
  }, [isPlaying]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  const handleAddSong = (e) => {
    const files = Array.from(e.target.files);
    const newSongs = files
      .filter(file => file.type === 'audio/mpeg')
      .map(file => ({ name: file.name, url: URL.createObjectURL(file) }));
    
    setPlaylist(prev => [...prev, ...newSongs]);
    if (playlist.length === 0 && newSongs.length > 0) {
      setCurrentIndex(0);
      setIsPlaying(true);
    }
  };

  const handlePlayPause = () => {
    const audio = audioRef.current;
    
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleNext = () => {
    if (playlist.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % playlist.length);
    setIsPlaying(true);
  };

  

  const handlePrev = () => {
    if (playlist.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + playlist.length) % playlist.length);
    setIsPlaying(true);
  };

  const handleRemove = (index) => {
    const updated = [...playlist];
    updated.splice(index, 1);
    setPlaylist(updated);
    if (index === currentIndex) {
      setCurrentIndex(0);
      setIsPlaying(false);
    }
  };

  const handleSeek = (e) => {
    const width = e.currentTarget.offsetWidth;
    const clickX = e.nativeEvent.offsetX;
    const duration = audioRef.current.duration;
    const newTime = (clickX / width) * duration;
    audioRef.current.currentTime = newTime;
    setProgress((newTime / duration) * 100);
  };

  const handleEnded = () => {
    handleNext();
  };

  const formatTime = (time) => {
    if (isNaN(time)) return '0:00';
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const currentSong = playlist[currentIndex];

  return (

    
    <>

     
      <input 
        type="file" 
        ref={fileInputRef}
        accept=".mp3" 
        onChange={handleAddSong} 
        className="file-input" 
        multiple
      />

      <div
  className={`minimize-trigger ${isMinimized ? 'show-arrow' : ''}`}
  onClick={() => setIsMinimized(!isMinimized)}
>
  <svg width="20" height="20" viewBox="0 0 24 24" stroke="white" fill="none">
    <path d={isMinimized ? "M5 15l7-7 7 7" : "M19 9l-7 7-7-7"} />
  </svg>
</div>

      
      <div className={`music-player-container ${isMinimized ? 'minimized' : ''}`}>
        <div className="music-player-bar">
         <>
 <audio
    ref={audioRef} // Now using the forwarded ref
    src={currentSong?.url}
    onCanPlay={() => setIsAudioReady(true)}
    onEnded={handleEnded}
    autoPlay={isPlaying}
  />
 
</>



          <div className="player-content">
            <div className="controls">
              <button onClick={handlePrev} className="control-btn" aria-label="Previous">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M19 12H5M12 19l-7-7 7-7"/>
                </svg>
              </button>
              <button onClick={handlePlayPause} className="control-btn play-pause" aria-label={isPlaying ? "Pause" : "Play"}>
                {isPlaying ? (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <rect x="6" y="4" width="4" height="16" rx="1"/>
                    <rect x="14" y="4" width="4" height="16" rx="1"/>
                  </svg>
                ) : (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M5 3l14 9-14 9V3z"/>
                  </svg>
                )}
              </button>
              <button onClick={handleNext} className="control-btn" aria-label="Next">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </button>
            </div>

            <div className="track-info">
              <div className="now-playing">
                {currentSong ? currentSong.name : 'No song selected'}
              </div>
              <div className="time-box">
                {audioRef.current && (
                  <>
                    <span>{formatTime(audioRef.current.currentTime)}</span>
                    <span>/</span>
                    <span>{formatTime(audioRef.current.duration)}</span>
                  </>
                )}
              </div>
            </div>

            <div className="progress-container">
              <div className="progress-bar" onClick={handleSeek}>
                <div className="progress" style={{ width: `${progress}%` }} />
              </div>
            </div>

            <div className="player-actions">
              <button onClick={triggerFileInput} className="action-btn" aria-label="Add songs">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M12 5v14M5 12h14"/>
                </svg>
              </button>
              <div className="volume-control">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M11 5L6 9H2v6h4l5 4V5z"/>
                </svg>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  className="volume-slider"
                />
              </div>
              <button 
                onClick={() => setShowPlaylist(!showPlaylist)} 
                className="action-btn"
                aria-label={showPlaylist ? "Hide playlist" : "Show playlist"}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M3 12h18M3 6h18M3 18h18"/>
                </svg>
              </button>
              
            </div>
          </div>
        </div>

        {showPlaylist && (
          <div className="playlist-popup">
            <div className="playlist-header">
              <h4>Playlist ({playlist.length})</h4>
              <button onClick={() => setShowPlaylist(false)} className="close-btn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>
            <ul>
              {playlist.length > 0 ? (
                playlist.map((song, index) => (
                  <li key={index} className={index === currentIndex ? 'active' : ''}>
                    <span className="song-name">{song.name}</span>
                    <div className="song-actions">
                      <button 
                        onClick={() => setCurrentIndex(index)} 
                        className="play-btn"
                        aria-label="Play this song"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path d="M5 3l14 9-14 9V3z"/>
                        </svg>
                      </button>
                      <button 
                        onClick={() => handleRemove(index)} 
                        className="remove-btn"
                        aria-label="Remove this song"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path d="M18 6L6 18M6 6l12 12"/>
                        </svg>
                      </button>
                    </div>
                  </li>
                ))
              ) : (
                <li className="empty-playlist">Add some songs to get started</li>
              )}
            </ul>
          </div>
        )}
      </div>
    </>
  );
}

export default MusicPlayer;