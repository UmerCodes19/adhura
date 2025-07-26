// Optimized MusicPlayer.jsx
import { useState, useEffect, useRef } from 'react';
import './MusicPlayer.css';
import { saveSongToDB, getAllSongsFromDB, deleteSongFromDB } from './idBHelpers';

function MusicPlayer({ audioRef }) {
  const [playlist, setPlaylist] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [volume, setVolume] = useState(0.6);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isAudioReady, setIsAudioReady] = useState(false);
  const [fileHashes, setFileHashes] = useState({});

  const fileInputRef = useRef(null);
  const progressIntervalRef = useRef(null);
  const prevSongUrlRef = useRef(null);

  useEffect(() => {
    const loadSongsFromIndexedDB = async () => {
      try {
        const storedSongs = await getAllSongsFromDB();
        const reconstructed = storedSongs.map(song => ({ ...song }));

        const hashes = reconstructed.reduce((acc, song) => {
          acc[song.hash] = true;
          return acc;
        }, {});
        setPlaylist(reconstructed);
        setFileHashes(hashes);
      } catch (err) {
        console.error('Error loading from IndexedDB:', err);
      }
    };
    loadSongsFromIndexedDB();
  }, []);

  useEffect(() => {
    const savedIndex = parseInt(localStorage.getItem('currentIndex'), 10);
    const savedTime = parseFloat(localStorage.getItem('currentTime'));
    if (!isNaN(savedIndex)) setCurrentIndex(savedIndex);
    if (!isNaN(savedTime) && audioRef.current) {
      audioRef.current.currentTime = savedTime;
    }
  }, []);

  useEffect(() => {
    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);

    if (isPlaying) {
      progressIntervalRef.current = setInterval(() => {
        const audio = audioRef.current;
        if (audio && !isNaN(audio.duration)) {
          setProgress((audio.currentTime / audio.duration) * 100);
          localStorage.setItem('currentTime', audio.currentTime);
          localStorage.setItem('currentIndex', currentIndex);
        }
      }, 500);
    }

    return () => clearInterval(progressIntervalRef.current);
  }, [isPlaying, currentIndex]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
  const audio = audioRef.current;
  if (!audio) return;

  const handleCanPlay = () => {
    setIsAudioReady(true);
    if (isPlaying) {
      audio.play().catch(e => {
        console.warn('Autoplay error:', e);
        setIsPlaying(false);
      });
    }
  };

  const handleError = () => {
    console.error('Audio error');
    setIsPlaying(false);
  };

  audio.addEventListener('canplay', handleCanPlay);
  audio.addEventListener('error', handleError);

  return () => {
    audio.removeEventListener('canplay', handleCanPlay);
    audio.removeEventListener('error', handleError);
  };
}, [isPlaying]);


 useEffect(() => {
  const audio = audioRef.current;
  const currentSong = playlist[currentIndex];
  if (!audio || !currentSong) return;

  
    console.log('Resetting visualizer for new song'); // Debug log
  // 👇 Reset visualizer state when switching song
if (window.visualizerRefs) {
  window.visualizerRefs.peakHistoryRef.current = [];
  window.visualizerRefs.currentPeakRef.current = 0;
  window.visualizerRefs.dynamicRangeRef.current = 50;
}


  // Clean up previous blob URL
  if (prevSongUrlRef.current) {
    URL.revokeObjectURL(prevSongUrlRef.current);
  }

  const newUrl = URL.createObjectURL(currentSong.blob);
  prevSongUrlRef.current = newUrl;
  audio.src = newUrl;
  audio.load();

  // Don't try to auto-play here — let the canplay handler trigger it
  setIsAudioReady(false);

  return () => {
    if (prevSongUrlRef.current) {
      URL.revokeObjectURL(prevSongUrlRef.current);
      prevSongUrlRef.current = null;
    }
  };
}, [currentIndex, playlist]);



  

  const generateFileHash = async (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        crypto.subtle.digest('SHA-256', e.target.result).then(hashBuffer => {
          const hashArray = Array.from(new Uint8Array(hashBuffer));
          resolve(hashArray.map(b => b.toString(16).padStart(2, '0')).join(''));
        });
      };
      reader.readAsArrayBuffer(file.slice(0, 64 * 1024));
    });
  };

  const handleAddSong = async (e) => {
    const files = Array.from(e.target.files).filter(file => file.type.startsWith('audio/') || file.name.toLowerCase().endsWith('.mp3'));
    if (files.length === 0) return alert('Select valid audio files');

    for (const file of files) {
      try {
        const hash = await generateFileHash(file);
        if (!fileHashes[hash]) {
          const blob = file.slice();
          const songObj = { name: file.name.replace(/\.[^/.]+$/, ""), hash, blob };
                    setPlaylist(prev => {
  const updated = [...prev, songObj];
  if (prev.length === 0) {
    setCurrentIndex(0);
    setIsPlaying(true);
  }
  return updated;
});


          try {
            await saveSongToDB(songObj);
          } catch (e) {
            if (e.name === 'QuotaExceededError') {
              alert('Storage limit reached. Delete some songs.');
              return;
            }
          }
          
          setFileHashes(prev => ({ ...prev, [hash]: true }));
          if (playlist.length === 0) {
            setCurrentIndex(0);
            setIsPlaying(true);
          }
        }
      } catch (err) {
        console.error('Error hashing file', err);
      }
    }
    e.target.value = '';
  };

  const handlePlayPause = async () => {
    const audio = audioRef.current;
    if (!audio || !playlist.length) return;

    try {
      isPlaying ? audio.pause() : await audio.play();
      setIsPlaying(!isPlaying);
    } catch (error) {
      setIsPlaying(false);
    }
  };

  const handleNext = () => {
    if (playlist.length > 0) {
      setCurrentIndex((prev) => (prev + 1) % playlist.length);
      setIsPlaying(true);
    }
  };

  const handlePrev = () => {
    if (playlist.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + playlist.length) % playlist.length);
    setIsPlaying(true);
  };


  const handleRemove = (index) => {
    const updated = [...playlist];
    const removed = updated.splice(index, 1)[0];
if (prevSongUrlRef.current) {
  URL.revokeObjectURL(prevSongUrlRef.current);
  prevSongUrlRef.current = null;
}
    deleteSongFromDB(removed.hash).catch(console.error);
    setFileHashes(prev => { const h = { ...prev }; delete h[removed.hash]; return h; });
    setPlaylist(updated);
    if (index === currentIndex) {
      setCurrentIndex(0);
      setIsPlaying(false);
      if (updated.length === 0) audioRef.current.src = '';
    }
  };

  const handleSeek = (e) => {
    const audio = audioRef.current;
    if (!audio || isNaN(audio.duration)) return;
    const width = e.currentTarget.offsetWidth;
    const newTime = (e.nativeEvent.offsetX / width) * audio.duration;
    audio.currentTime = newTime;
    setProgress((newTime / audio.duration) * 100);
  };

  const handleEnded = () => handleNext();

  const triggerFileInput = () => fileInputRef.current.click();
  const formatTime = (time) => isNaN(time) ? '0:00' : `${Math.floor(time / 60)}:${Math.floor(time % 60).toString().padStart(2, '0')}`;
  const currentSong = playlist[currentIndex];

  // Return your full JSX here (truncated due to length limits)
  return (
    <>
      <input 
        type="file" 
        ref={fileInputRef}
        accept="audio/*" // More flexible audio file acceptance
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
          <audio
            ref={audioRef}
            onEnded={handleEnded}
            autoPlay={isPlaying}
          />
          
          <div className="player-content">
            <div className="controls">
              <button onClick={handlePrev} className="control-btn" aria-label="Previous" disabled={!playlist.length}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M19 12H5M12 19l-7-7 7-7"/>
                </svg>
              </button>
              <button 
                onClick={handlePlayPause} 
                className="control-btn play-pause" 
                aria-label={isPlaying ? "Pause" : "Play"}
                disabled={!playlist.length}
              >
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
              <button onClick={handleNext} className="control-btn" aria-label="Next" disabled={!playlist.length}>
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
                disabled={!playlist.length}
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
                        onClick={() => {
                          setCurrentIndex(index);
                          setIsPlaying(true);
                        }} 
                        className="play-btn"
                        aria-label="Play this song"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path d="M5 3l14 9-14 9V3z"/>
                        </svg>
                      </button>
                      <button 
                        onClick={() => handleRemove(index)} 
                        aria-label="Remove this song"
                                                className="play-btn1"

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
