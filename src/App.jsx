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

  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [userId, setUserId] = useState(null);
  const [user, setUser] = useState(null);

  // 🧠 Listen to login/logout
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      if (u) {
        setUser(u);
        setUserId(u.uid);
        console.log('[Auth] Logged in:', u.uid);
      } else {
        setUser(null);
        setUserId('demo-user'); // fallback user
        console.log('[Auth] Guest mode');
      }
    });

    // 🔁 Handle mobile redirect login
    getRedirectResult(auth)
      .then((result) => {
        if (result?.user) {
          console.log('[Redirect] Login successful');
          setUser(result.user);
          setUserId(result.user.uid);
        }
      })
      .catch((err) => console.error('[Redirect] Login error:', err));

    return () => unsub();
  }, []);

  // 🔄 Fetch tasks when userId is ready
  useEffect(() => {
    if (!userId) return;

    const fetchTasks = async () => {
      try {
        const querySnapshot = await getDocs(
          collection(db, 'users', userId, 'tasks')
        );
        const fetched = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setTasks(fetched);
      } catch (err) {
        console.error('[Firestore] Fetch error:', err);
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

  // 🔓 Login trigger
  const handleLogin = () => {
    const isMobile = /Android|iPhone|iPad/i.test(navigator.userAgent);
    isMobile
      ? signInWithRedirect(auth, provider)
      : signInWithPopup(auth, provider);
  };

  // 🔒 Logout trigger
  const handleLogout = () => {
    signOut(auth);
    setUser(null);
    setUserId('demo-user');
  };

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

      {/* 🧠 Optional login buttons */}
      {!user && (
        <button onClick={handleLogin} className="primary-button">
          Sign in with Google
        </button>
      )}
      {user && (
        <button onClick={handleLogout} className="secondary-button">
          Logout ({user.displayName})
        </button>
      )}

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
