import React, { useState, useEffect } from 'react';
import './WallpaperSettings.css';
import { db } from '../firebase';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import axios from 'axios';
import morning from '../assets/wallpapers/morning2.jpeg';
import afternoon from '../assets/wallpapers/afternoon2.jpeg';
import evening from '../assets/wallpapers/evening2.jpeg';
import night from '../assets/wallpapers/night.jpeg';

const WallpaperSettings = ({ onWallpaperSelect }) => {
  const [mode, setMode] = useState('default');
  const [personalImages, setPersonalImages] = useState([]);
  const [selectedWallpaper, setSelectedWallpaper] = useState(null);
  const [loading, setLoading] = useState(false);

  const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
  const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;

  useEffect(() => {
    if (!CLOUDINARY_UPLOAD_PRESET || !CLOUDINARY_CLOUD_NAME) {
      console.warn('Cloudinary config missing!');
    } else {
      console.log({
        cloudName: CLOUDINARY_CLOUD_NAME,
        preset: CLOUDINARY_UPLOAD_PRESET
      });
    }
  }, []);

   const defaultWallpapers = [
  { name: 'Morning', url: morning, id: 'morning' },
  { name: 'Afternoon', url: afternoon, id: 'afternoon' },
  { name: 'Evening', url: evening, id: 'evening' },
  { name: 'Night', url: night, id: 'night' }
];



  useEffect(() => {
    const fetchWallpapers = async () => {
      const user = getAuth().currentUser;
      if (!user) return;

      setLoading(true);
      try {
        const userRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(userRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          setPersonalImages(data.wallpapers || []);
            const isDefault = defaultWallpapers.some(wp => wp.url === data.selectedWallpaper);
          setSelectedWallpaper(data.selectedWallpaper || null);

          if (data.selectedWallpaper) {
            onWallpaperSelect(data.selectedWallpaper);
          }
        } else {
          await setDoc(userRef, {
            wallpapers: [],
            selectedWallpaper: null
          });
        }
      } catch (error) {
        console.error("Error fetching wallpapers:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchWallpapers();
  }, [onWallpaperSelect]);

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    const user = getAuth().currentUser;
    if (!user) return;

    setLoading(true);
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
      console.error("Upload error details:", {
        message: error.message,
        response: error.response?.data,
        config: error.config
      });
    } finally {
      setLoading(false);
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

  return (
    <div className="wallpaper-settings">
      <div className="wallpaper-options">
        <button onClick={() => setMode('default')} className={mode === 'default' ? 'active' : ''}>Default</button>
        <button onClick={() => setMode('personal')} className={mode === 'personal' ? 'active' : ''}>Personal</button>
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
};

export default WallpaperSettings;
