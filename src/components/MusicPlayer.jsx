import { useState, useEffect, useRef } from 'react';
import './MusicPlayer.css';
import { saveSongToDB, getAllSongsFromDB, deleteSongFromDB } from './idbHelpers';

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
  const progressIntervalRef = useRef(null);
  const prevSongUrlRef = useRef(null);
  const [fileHashes, setFileHashes] = useState({});

  

   useEffect(() => {
  const loadSongsFromIndexedDB = async () => {
    try {
      const storedSongs = await getAllSongsFromDB();
      const reconstructed = storedSongs.map(song => ({
        ...song,
        url: URL.createObjectURL(song.blob),
      }));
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
    if (playlist.length > 0) {
      // Only store metadata, not the actual files
      const playlistMeta = playlist.map(song => ({
        name: song.name,
        hash: song.hash,
        // Add any other metadata you want to persist
      }));
      localStorage.setItem('playlistMeta', JSON.stringify(playlistMeta));
    }
  }, [playlist]);


  const generateFileHash = async (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const arrayBuffer = e.target.result;
        crypto.subtle.digest('SHA-256', arrayBuffer).then(hashBuffer => {
          const hashArray = Array.from(new Uint8Array(hashBuffer));
          const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
          resolve(hashHex);
        });
      };
      reader.readAsArrayBuffer(file.slice(0, 1024)); // Only hash first 1KB for performance
    });
  };

  useEffect(() => {
    // Clear any existing interval
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
    }

    // Set up new interval only if playing
    if (isPlaying) {
      progressIntervalRef.current = setInterval(() => {
        const audio = audioRef.current;
        if (audio && !isNaN(audio.duration)) {
          setProgress((audio.currentTime / audio.duration) * 100);
        }
      }, 500);
    }

    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    };
  }, [isPlaying]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleCanPlay = () => {
      setIsAudioReady(true);
      if (isPlaying) {
        audio.play().catch(e => {
          console.error("Playback failed:", e);
          setIsPlaying(false);
        });
      }
    };

    const handleError = () => {
      console.error("Audio playback error");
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
  if (!audio || !playlist.length) return;

  const currentSong = playlist[currentIndex];
  if (!currentSong) return;

  // Only update src if the song URL changed
  if (currentSong.url !== prevSongUrlRef.current) {
    prevSongUrlRef.current = currentSong.url;
    audio.src = currentSong.url;
    audio.load();

    if (isPlaying) {
      audio.play().catch(e => {
        console.error("Autoplay failed:", e);
        setIsPlaying(false);
      });
    }
  }
}, [currentIndex, playlist, isPlaying]);


  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

   const handleAddSong = async (e) => {
    const files = Array.from(e.target.files);
    
    // Filter for audio files more efficiently
    const audioFiles = files.filter(file => 
      file.type.startsWith('audio/') || 
      file.name.toLowerCase().endsWith('.mp3')
    );

    if (audioFiles.length === 0) {
      alert('Please select valid audio files (MP3 recommended)');
      return;
    }

    // Process files in batches to avoid UI freezing
    const batchSize = 5;
    for (let i = 0; i < audioFiles.length; i += batchSize) {
      const batch = audioFiles.slice(i, i + batchSize);
      const newSongs = [];
      
      for (const file of batch) {
        try {
          const hash = await generateFileHash(file);
          
          // Skip if file already exists
          if (!fileHashes[hash]) {
            const url = URL.createObjectURL(file);
            const blob = file.slice(); // Make sure it's stored clean
const songObj = {
  name: file.name.replace(/\.[^/.]+$/, ""),
  hash,
  blob
};
await saveSongToDB(songObj);

newSongs.push({
  ...songObj,
  url: URL.createObjectURL(blob)
});

            setFileHashes(prev => ({ ...prev, [hash]: true }));
          }
        } catch (error) {
          console.error('Error processing file:', file.name, error);
        }
      }

      if (newSongs.length > 0) {
        setPlaylist(prev => {
          const updated = [...prev, ...newSongs];
          // Auto-play first song if playlist was empty
          if (prev.length === 0) {
            setCurrentIndex(0);
            setIsPlaying(true);
          }
          return updated;
        });
      }
    }

    // Reset input
    e.target.value = '';
  };

  const handlePlayPause = async () => {
    const audio = audioRef.current;
    if (!audio || !playlist.length) return;
    
    try {
      if (isPlaying) {
        audio.pause();
      } else {
        await audio.play();
      }
      setIsPlaying(!isPlaying);
    } catch (error) {
      console.error("Playback error:", error);
      setIsPlaying(false);
    }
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
    const removedSong = updated[index];
    
    URL.revokeObjectURL(removedSong.url);
    updated.splice(index, 1);
    setPlaylist(updated);
    deleteSongFromDB(removedSong.hash).catch(console.error);

    setFileHashes(prev => {
      const newHashes = { ...prev };
      delete newHashes[removedSong.hash];
      return newHashes;
    });

    if (index === currentIndex) {
      setCurrentIndex(Math.min(currentIndex, updated.length - 1));
      setIsPlaying(false);
      if (updated.length === 0) {
        audioRef.current.src = '';
      }
    }
  };

  const handleSeek = (e) => {
    const audio = audioRef.current;
    if (!audio || isNaN(audio.duration)) return;
    
    const width = e.currentTarget.offsetWidth;
    const clickX = e.nativeEvent.offsetX;
    const duration = audio.duration;
    const newTime = (clickX / width) * duration;
    audio.currentTime = newTime;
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