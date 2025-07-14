import { useState, useEffect } from 'react';
import './WallpaperSettings.css';
import { db } from '../firebase';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

function WallpaperSettings({ onWallpaperSelect }) {
  const [mode, setMode] = useState('default');
  const [personalImages, setPersonalImages] = useState([]);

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

  // 🔁 Fetch wallpapers from Firestore when component mounts
  useEffect(() => {
    const fetchWallpapers = async () => {
      const user = getAuth().currentUser;
      if (!user) return;

      const userRef = doc(db, 'users', user.uid);
      const docSnap = await getDoc(userRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        setPersonalImages(data.wallpapers || []);
      } else {
        await setDoc(userRef, { wallpapers: [] });
      }
    };

    fetchWallpapers();
  }, []);

  // 📤 Upload new wallpapers
  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    const urls = files.map(file => URL.createObjectURL(file));
    const updated = [...personalImages, ...urls];

    setPersonalImages(updated);

    const user = getAuth().currentUser;
    if (user) {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, { wallpapers: updated });
    }
  };

  // ❌ Remove a wallpaper
  const handleRemove = async (urlToRemove) => {
    const updated = personalImages.filter((url) => url !== urlToRemove);
    setPersonalImages(updated);

    const user = getAuth().currentUser;
    if (user) {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, { wallpapers: updated });
    }
  };

  // ✅ Select a wallpaper
  const handleSelect = (url) => {
    const isBlob = url.startsWith('blob:');
    const finalUrl = isBlob ? url : url + "?auto=format&fit=crop&w=1400&q=80&ts=" + Date.now();
    onWallpaperSelect(finalUrl);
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
              <div className="img-wrapper" key={idx}>
                <img src={url} onClick={() => handleSelect(url)} />
                <button className="remove-btn" onClick={() => handleRemove(url)}>🗑️</button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default WallpaperSettings;
