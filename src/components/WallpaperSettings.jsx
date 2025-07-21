import React, { useState, useEffect } from 'react';
import './WallpaperSettings.css';
import { db } from '../firebase';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import axios from 'axios';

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

  const getTimeBasedImages = (hour) => {
    if (hour >= 6 && hour < 12) {
      return [
        "https://images.unsplash.com/photo-1470770903676-69b98201ea1c",
        "https://images.unsplash.com/photo-1524504388940-b1c1722653e1"
      ];
    } else if (hour >= 12 && hour < 18) {
      return [
        "https://images.unsplash.com/photo-1499955085172-a104c9463ece",
        "https://images.unsplash.com/photo-1506744038136-46273834b3fb",
        "https://images.unsplash.com/photo-1586190848861-99aa4a171e90"
      ];
    } else if (hour >= 18 && hour < 20) {
      return [
        "https://images.unsplash.com/photo-1519681393784-d120267933ba",
        "https://images.unsplash.com/photo-1470770841072-f978cf4d019e",
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e"
      ];
    } else {
      return [
        "https://images.unsplash.com/photo-1504384308090-c894fdcc538d",
        "https://images.unsplash.com/photo-1511739001486-6bfe10ce785f"
      ];
    }
  };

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
      const finalUrl = url.includes('cloudinary')
        ? url + "?auto=format&fit=crop&w=1400&q=80"
        : url;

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
          {Object.entries({
            morning: getTimeBasedImages(8),
            afternoon: getTimeBasedImages(14),
            evening: getTimeBasedImages(18),
            night: getTimeBasedImages(22)
          }).map(([time, imgs]) => (
            <div key={time} className="section">
              <h4>{time.toUpperCase()}</h4>
              <div className="img-row">
                {imgs.map((url, idx) => (
                  <img key={idx} src={url} onClick={() => handleSelect(url)} />
                ))}
              </div>
            </div>
          ))}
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
                <img src={url} onClick={() => handleSelect(url)} />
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
