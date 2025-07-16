import { useEffect, useState } from 'react';
import './App.css';

import MoodBackground from './components/MoodBackground';
import QuoteBox from './components/QuoteBox';
import NavButton from './components/NavButton';
import TopBar from './components/TopBar';
import TimeCards from './components/TimeCards';
import WeatherEffects from './components/WeatherEffects';
import Logo from './components/Logo';
import BottomTray from './components/BottomTray';

import { db, auth, provider } from './firebase';
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
} from 'firebase/firestore';

import {
  onAuthStateChanged,
  getRedirectResult,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth';

function App() {
  const [weather, setWeather] = useState(null);
  const [selectedBg, setSelectedBg] = useState(null);
  const [quoteMode, setQuoteMode] = useState('default');
  const [personalQuotes, setPersonalQuotes] = useState([]);

  const [user, setUser] = useState(null);
  const [userId, setUserId] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);

  // ✅ Auth flow & redirect support
 useEffect(() => {
  const checkAuth = async () => {
    console.log('[App] Checking redirect result first...');

    try {
      const result = await getRedirectResult(auth);
      if (result?.user) {
        console.log('[Redirect] Login successful:', result.user.email);
        setUser(result.user);
        setUserId(result.user.uid);
        setAuthChecked(true);
        return; // ✅ Done
      } else {
        console.log('[Redirect] No redirect user found');
      }
    } catch (err) {
      console.error('[Redirect] Error:', err.message);
    }

    console.log('[App] Setting up auth state listener...');
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      if (u) {
        console.log('[Auth] User detected via listener:', u.email);
        setUser(u);
        setUserId(u.uid);
      } else {
        console.log('[Auth] No user — using demo mode');
        setUser(null);
        setUserId('demo-user');
      }
      setAuthChecked(true);
    });

    return () => unsubscribe();
  };

  checkAuth();
}, []);


  // ✅ Fetch tasks from Firestore
  useEffect(() => {
    if (!userId) return;

    const fetchTasks = async () => {
      try {
        console.log('[Firestore] Fetching tasks for:', userId);
        const querySnapshot = await getDocs(collection(db, 'users', userId, 'tasks'));
        const fetched = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setTasks(fetched);
      } catch (err) {
        console.error('[Firestore] Fetch tasks failed:', err);
      } finally {
        setLoadingTasks(false);
      }
    };

    fetchTasks();
  }, [userId]);

  // ✅ Task actions
  const addTask = async (task) => {
    console.log('[Task] Adding:', task);
    const docRef = await addDoc(collection(db, 'users', userId, 'tasks'), task);
    setTasks((prev) => [...prev, { ...task, id: docRef.id }]);
  };

  const updateTask = async (task) => {
    console.log('[Task] Updating:', task);
    await updateDoc(doc(db, 'users', userId, 'tasks', task.id), task);
    setTasks((prev) => prev.map((t) => (t.id === task.id ? task : t)));
  };

  const deleteTask = async (id) => {
    console.log('[Task] Deleting ID:', id);
    await deleteDoc(doc(db, 'users', userId, 'tasks', id));
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  // ✅ Login handler
  const handleLogin = () => {
    console.log('[Login] Attempting login...');
    const isMobile = /Android|iPhone|iPad/i.test(navigator.userAgent);
    if (isMobile) {
      console.log('[Login] Mobile detected → Redirect');
      signInWithRedirect(auth, provider);
    } else {
      console.log('[Login] Desktop detected → Popup');
      signInWithPopup(auth, provider)
        .then((result) => {
          console.log('[Popup] Login successful:', result.user.email);
        })
        .catch((err) => {
          console.error('[Popup] Login failed:', err.message);
        });
    }
  };

  // ✅ Logout handler
  const handleLogout = () => {
    console.log('[Logout] Signing out...');
    signOut(auth);
    setUser(null);
    setUserId('demo-user');
  };

  // 🧠 Wait for Firebase before rendering UI
  if (!authChecked) {
    return (
      <div className="loading-screen">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="home-container">
      <div className="glass-card2">
        <Logo />
      </div>

      <MoodBackground
        weather={weather}
        selectedBg={selectedBg}
        key={selectedBg}
      />
      <WeatherEffects weather={weather} />

      <TopBar
        onWeatherChange={setWeather}
        onWallpaperSelect={setSelectedBg}
        quoteMode={quoteMode}
        setQuoteMode={setQuoteMode}
        personalQuotes={personalQuotes}
        setPersonalQuotes={setPersonalQuotes}
        handleLogin={handleLogin}
        handleLogout={handleLogout}
        user={user}
      />

      <TimeCards />

      <div className="center-content">
        <div className="glass-card2">
          <QuoteBox mode={quoteMode} personalQuotes={personalQuotes} />
        </div>
      </div>

      <BottomTray
        tasks={tasks}
        setTasks={setTasks}
        addTask={addTask}
        updateTask={updateTask}
        deleteTask={deleteTask}
      />
    </div>
  );
}

export default App;
