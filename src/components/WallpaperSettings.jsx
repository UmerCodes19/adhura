import React, { useState, useEffect, useMemo } from 'react';
import './WallpaperSettings.css';
import { db } from '../firebase';
import { doc, getDoc, updateDoc  } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import Loader from './Loader'; // Your custom loader component
import morning from '../assets/wallpapers/morning2.jpeg';
import afternoon from '../assets/wallpapers/afternoon2.jpeg';
import evening from '../assets/wallpapers/evening2.jpeg';
import night from '../assets/wallpapers/night.jpeg';
import axios from 'axios';

const WallpaperSettings = React.memo(({ onWallpaperSelect }) => {
  const [mode, setMode] = useState('default');
  const [personalImages, setPersonalImages] = useState([]);
  const [selectedWallpaper, setSelectedWallpaper] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [defaultImagesLoaded, setDefaultImagesLoaded] = useState(false);
  const [firebaseDataLoaded, setFirebaseDataLoaded] = useState(false);

  const defaultWallpapers = useMemo(() => [
    { name: 'Morning', url: morning, id: 'morning' },
    { name: 'Afternoon', url: afternoon, id: 'afternoon' },
    { name: 'Evening', url: evening, id: 'evening' },
    { name: 'Night', url: night, id: 'night' }
  ], []);

  // Preload default images and track when they're loaded
  useEffect(() => {
    let loadedCount = 0;
    const totalImages = defaultWallpapers.length;
    
    const handleImageLoad = () => {
      loadedCount++;
      if (loadedCount === totalImages) {
        setDefaultImagesLoaded(true);
      }
    };

    defaultWallpapers.forEach(wp => {
      const img = new Image();
      img.src = wp.url;
      img.onload = handleImageLoad;
      img.onerror = handleImageLoad; // Also count as loaded if error occurs
    });
  }, [defaultWallpapers]);

  // Load Firebase data
  useEffect(() => {
    const fetchWallpapers = async () => {
      const user = getAuth().currentUser;
      if (!user) {
        setFirebaseDataLoaded(true);
        return;
      }

      try {
        const userRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(userRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          setPersonalImages(data.wallpapers || []);
          setSelectedWallpaper(data.selectedWallpaper || null);

          if (data.selectedWallpaper) {
            onWallpaperSelect(data.selectedWallpaper);
          }
        }
      } catch (error) {
        console.error("Error fetching wallpapers:", error);
      } finally {
        setFirebaseDataLoaded(true);
      }
    };

    fetchWallpapers();
  }, [onWallpaperSelect]);

  // Determine when everything is loaded
  useEffect(() => {
    if (defaultImagesLoaded && firebaseDataLoaded) {
      setIsLoading(false);
    }
  }, [defaultImagesLoaded, firebaseDataLoaded]);

 const handleImageUpload = async (e) => {
  const files = Array.from(e.target.files);
  if (!files.length) return;

  const user = getAuth().currentUser;
  if (!user) return;

const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;

if (!CLOUDINARY_UPLOAD_PRESET || !CLOUDINARY_URL) {
    console.error("Cloudinary environment variables missing!");
    return;
  }

  setIsLoading(true);
  try {
    const newUrls = [];

    for (const file of files) {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

      const response = await axios.post(CLOUDINARY_URL, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      newUrls.push(response.data.secure_url);
    }

    const updated = [...personalImages, ...newUrls];
    const userRef = doc(db, 'users', user.uid);
    await updateDoc(userRef, {
      wallpapers: updated,
      selectedWallpaper: newUrls[0]
    });

    setPersonalImages(updated);
    setSelectedWallpaper(newUrls[0]);
    onWallpaperSelect(newUrls[0]);
  } catch (error) {
    console.error("Upload error details:", error);
  } finally {
    setIsLoading(false);
  }
};


  const handleRemove = async (urlToRemove) => {
    const user = getAuth().currentUser;
    if (!user) return;

    const updated = personalImages.filter(url => url !== urlToRemove);
    let newSelected = selectedWallpaper;

    if (urlToRemove === selectedWallpaper) {
      newSelected = updated.length > 0 ? updated[0] : null;
    }

    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        wallpapers: updated,
        selectedWallpaper: newSelected
      });

      setPersonalImages(updated);
      setSelectedWallpaper(newSelected);
      onWallpaperSelect(newSelected);
    } catch (error) {
      console.error("Error removing wallpaper:", error);
    }
  };

  const handleSelect = async (url) => {
    const user = getAuth().currentUser;
    if (!user) return;

    try {
       const finalUrl = url;

      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, { selectedWallpaper: finalUrl });

      setSelectedWallpaper(finalUrl);
      onWallpaperSelect(finalUrl);
    } catch (error) {
      console.error("Error selecting wallpaper:", error);
    }
  };

 if (isLoading) {
    return (
      <div className="wallpaper-settings-loading">
        <Loader /> {/* Your custom loader component */}
        <p>Loading wallpapers...</p>
      </div>
    );
  }

  return (
    <div className="wallpaper-settings">
      <div className="wallpaper-options">
        <button onClick={() => setMode('default')} className={mode === 'default' ? 'active' : ''}>
          Default
        </button>
        <button onClick={() => setMode('personal')} className={mode === 'personal' ? 'active' : ''}>
          Personal
        </button>
      </div>

      {mode === 'default' && (
        <div className="default-sections">
          <h4>Select a Default Wallpaper</h4>
          <div className="img-row">
            {defaultWallpapers.map((wallpaper) => (
              <div 
                key={wallpaper.id}
                className={`wallpaper-thumb ${wallpaper.url === selectedWallpaper ? 'selected' : ''}`}
                onClick={() => handleSelect(wallpaper.url)}
              >
                <img 
                  src={wallpaper.url} 
                  alt={wallpaper.name}
                  loading="lazy"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'fallback-image-url.jpg';
                  }}
                />
                <span>{wallpaper.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {mode === 'personal' && (
        <>
          <label className="upload-btn">
            📁 Upload Wallpapers
            <input type="file" accept="image/*" multiple onChange={handleImageUpload} hidden />
          </label>
          <div className="img-row">
            {personalImages.map((url, idx) => (
              <div className={`img-wrapper ${url === selectedWallpaper ? 'selected' : ''}`} key={idx}>
                <img 
                  src={url} 
                  onClick={() => handleSelect(url)} 
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'fallback-image-url.jpg';
                  }}
                />
                <button className="remove-btn" onClick={() => handleRemove(url)}>🗑️</button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
});;

export default WallpaperSettings;
