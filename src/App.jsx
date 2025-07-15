import { useEffect, useState } from 'react';
import './App.css';

import MoodBackground from './components/MoodBackground';
import QuoteBox from './components/QuoteBox';
import NavButton from './components/NavButton';
import TopBar from './components/TopBar';
import TimeCards from './components/TimeCards';
import WeatherEffects from './components/WeatherEffects';
import Logo from './components/Logo';
import TaskTray from './components/TaskTray';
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
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      if (u) {
        setUser(u);
        setUserId(u.uid);
        console.log('[Auth] Logged in:', u.email);
      } else {
        setUser(null);
        setUserId('demo-user');
        console.log('[Auth] Guest mode');
      }
      setAuthChecked(true);
    });

    getRedirectResult(auth)
      .then((result) => {
        if (result?.user) {
          console.log('[Redirect] Login success:', result.user.email);
          setUser(result.user);
          setUserId(result.user.uid);
        }
      })
      .catch((err) => {
        console.error('[Redirect] Login failed:', err.message);
      });

    return () => unsubscribe();
  }, []);

  // ✅ Fetch tasks from Firestore
  useEffect(() => {
    if (!userId) return;

    const fetchTasks = async () => {
      try {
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
    const docRef = await addDoc(collection(db, 'users', userId, 'tasks'), task);
    setTasks((prev) => [...prev, { ...task, id: docRef.id }]);
  };

  const updateTask = async (task) => {
    await updateDoc(doc(db, 'users', userId, 'tasks', task.id), task);
    setTasks((prev) => prev.map((t) => (t.id === task.id ? task : t)));
  };

  const deleteTask = async (id) => {
    await deleteDoc(doc(db, 'users', userId, 'tasks', id));
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  // ✅ Login handler
  const handleLogin = () => {
    const isMobile = /Android|iPhone|iPad/i.test(navigator.userAgent);
    isMobile
      ? signInWithRedirect(auth, provider)
      : signInWithPopup(auth, provider);
  };

  // ✅ Logout handler
  const handleLogout = () => {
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
      />

      <TimeCards />

      <div className="center-content">
        <div className="glass-card2">
          <QuoteBox mode={quoteMode} personalQuotes={personalQuotes} />
        </div>
      </div>

      {/* 🔐 Auth Buttons */}
      <div style={{ textAlign: 'center', marginTop: '1rem' }}>
        {!user ? (
          <button onClick={handleLogin} className="primary-button">
            Sign in with Google
          </button>
        ) : (
          <button onClick={handleLogout} className="secondary-button">
            Logout ({user.displayName})
          </button>
        )}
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
