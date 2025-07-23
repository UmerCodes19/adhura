import { useState, useEffect, useCallback } from 'react';
import './TopBar.css';
import WallpaperSettings from './WallpaperSettings';
import QuoteSettings from './QuoteSettings';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

import { auth, provider, signInWithPopup, signOut, db } from '../firebase';

import { isMobile } from 'react-device-detect';
import { signInWithRedirect, getRedirectResult } from 'firebase/auth';



function TopBar({
  onWeatherChange,
  onWallpaperSelect,
  quoteMode,
  setQuoteMode,
  personalQuotes,
  setPersonalQuotes,
  visualizerSettings, // 
  setVisualizerSettings, // A
}) {
  const [showSettings, setShowSettings] = useState(false);
  const [closing, setClosing] = useState(false);
  const [activeTab, setActiveTab] = useState('Profile');
  const [user, setUser] = useState(null);

  const tabs = ['Profile', 'Wallpaper', 'Quotes', 'Visualizer', 'System']; // Changed 'Reminders' to 'Visualizer'
useEffect(() => {
  const unsub = auth.onAuthStateChanged(async (user) => {
    setUser(user);
    if (user) {
      try {
        const docRef = doc(db, "users", user.uid);
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          const data = snap.data();
          
          if (data.selectedWallpaper) {
            onWallpaperSelect(data.selectedWallpaper);
          }
          
          if (data.quotes) {
            setPersonalQuotes(data.quotes);
          }
          
          if (data.quoteMode) {
            setQuoteMode(data.quoteMode);
          }
        }
      } catch (error) {
        console.error("Error loading initial settings:", error);
      }
    } else {
      // Reset to default wallpaper when user logs out
      onWallpaperSelect(null); // or pass a default wallpaper URL
    }
  });
  return () => unsub();
}, [onWallpaperSelect, setPersonalQuotes, setQuoteMode]);

 

const handleWallpaperSelect = useCallback((url) => {
    onWallpaperSelect(url);
  }, [onWallpaperSelect]);


 const handleLogin = () => {
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  if (isMobile) {
    signInWithRedirect(auth, provider); // ✅ Works on mobile
  } else {
    signInWithPopup(auth, provider);
  }
};


useEffect(() => {
  const checkRedirect = async () => {
    try {
      const result = await getRedirectResult(auth);
      if (result && result.user) {
        setUser(result.user);
      }
    } catch (error) {
      console.error('Redirect login error:', error);
    }
  };
  checkRedirect();
}, []);


  

  const handleLogout = () => {
    signOut(auth).catch((err) => {
      console.error("Logout error:", err);
    });
  };

  const handleClose = () => {
    setClosing(true);
    setTimeout(() => {
      setShowSettings(false);
      setClosing(false);
    }, 400); // matches animation duration
  };

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  return (
    <>
   <div className="greeting-message">
  {user ? (
    `Hey, ${user.displayName.split(' ')[0]}`

  ) : (
    <span onClick={handleLogin} className="login-link">
      Sign Up
     
    </span>
  )}
</div>
      <div className="top-bar">
<div className="weather-buttons">
  <button title="Reset" onClick={() => onWeatherChange('none')}>❌</button>
  <button title="Rain" onClick={() => onWeatherChange('rain')}>🌧️</button>
  <button title="Sun" onClick={() => onWeatherChange('sun')}>☀️</button>
  <button title="Wind" onClick={() => onWeatherChange('wind')}>🌬️</button>
</div>

        
      </div>

      {/* Floating gear button */}
      <button className="floating-settings-btn" onClick={() => setShowSettings(true)}>
        ⚙️
      </button>

      {/* Settings Drawer */}
      {showSettings && (
        <div className={`settings-drawer ${closing ? 'closing' : ''}`}>
          <div className="drawer-header">
            Settings
            <button onClick={handleClose}>✕</button>
          </div>
          <div className="drawer-body">
            <div className="drawer-tabs">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  className={tab === activeTab ? 'active' : ''}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="drawer-content">
              {activeTab === 'Profile' ? (
                <div className="profile-tab">
                  {user ? (
                    <>
                      <img src={user.photoURL} alt="Profile" className="profile-pic" />
                      <h3>{user.displayName}</h3>
                      <p>{user.email}</p>
<button className="upload-btn" onClick={handleLogout}>🔒 Logout</button>
                    </>
                  ) : (
<button className="upload-btn" onClick={handleLogin}>🔓 Sign in with Google</button>
                  )}
                </div>
              ) : activeTab === 'Wallpaper' ? (
                <WallpaperSettings onWallpaperSelect={handleWallpaperSelect} />
              ) : activeTab === 'Quotes' ? (
                <QuoteSettings
  quoteMode={quoteMode}
  setQuoteMode={setQuoteMode}
  personalQuotes={personalQuotes}
  setPersonalQuotes={setPersonalQuotes}
/>
              ) :activeTab === 'Visualizer' ? (
    <div className="visualizer-settings">
      <h3>Audio Visualizer</h3>
      <div className="setting-toggle">
        <label>
          <input 
            type="checkbox" 
            checked={visualizerSettings.flashEnabled}
            onChange={(e) => setVisualizerSettings({
              ...visualizerSettings,
              flashEnabled: e.target.checked
            })}
          />
          Flash Effects
        </label>
      </div>
      <div className="setting-toggle">
        <label>
          <input 
            type="checkbox" 
            checked={visualizerSettings.zoomEnabled}
            onChange={(e) => setVisualizerSettings({
              ...visualizerSettings,
              zoomEnabled: e.target.checked
            })}
          />
          Zoom Effects
        </label>
      </div>
      <div className="setting-toggle">
        <label>
          <input 
            type="checkbox" 
            checked={visualizerSettings.hueEnabled}
            onChange={(e) => setVisualizerSettings({
              ...visualizerSettings,
              hueEnabled: e.target.checked
            })}
          />
          Color Effects
        </label>
      </div>
    </div>
  ) :
              
              
              (
                <>
                  <h3>{activeTab}</h3>
                  <p>This is your <strong>{activeTab}</strong> settings content.</p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default TopBar;
