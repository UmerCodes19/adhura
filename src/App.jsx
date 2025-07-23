import { useEffect, useState , useRef } from 'react';
import './App.css';

import MoodBackground from './components/MoodBackground';
import QuoteBox from './components/QuoteBox';
import NavButton from './components/NavButton';
import TopBar from './components/TopBar';
import TimeCards from './components/TimeCards';
import WeatherEffects from './components/WeatherEffects';
import Logo from './components/Logo';
import BottomTray from './components/BottomTray';
import Test from './components/Test';
import { Toaster } from 'react-hot-toast';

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
    const audioRef = useRef(null);
      const [visualizerSettings, setVisualizerSettings] = useState({
    flashEnabled: true,
    zoomEnabled: true,
    hueEnabled: true
  });



     useEffect(() => {
    // This ensures the audio element is available when MoodBackground mounts
    audioRef.current = new Audio();
  }, []);

  // 🔐 Handle Firebase Auth
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const result = await getRedirectResult(auth);
        if (result?.user) {
          setUser(result.user);
          setUserId(result.user.uid);
          setAuthChecked(true);
          return;
        }
      } catch (err) {
        // fail silently
      }

      const unsubscribe = onAuthStateChanged(auth, (u) => {
        if (u) {
          setUser(u);
          setUserId(u.uid);
        } else {
          setUser(null);
          setUserId('demo-user');
        }
        setAuthChecked(true);
      });

      return () => unsubscribe();
    };

    checkAuth();
  }, []);

  // 📥 Load tasks from Firestore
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
        // silently fail
      } finally {
        setLoadingTasks(false);
      }
    };

    fetchTasks();
  }, [userId]);

  // ➕➖ Task handlers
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

  // 🔐 Auth actions
  const handleLogin = () => {
    const isMobile = /Android|iPhone|iPad/i.test(navigator.userAgent);
    if (isMobile) {
      signInWithRedirect(auth, provider);
    } else {
      signInWithPopup(auth, provider).catch(() => {});
    }
  };

  const handleLogout = () => {
    signOut(auth);
    setUser(null);
    setUserId('demo-user');
  };

  // ⏳ Show loading screen while auth is unresolved
  if (!authChecked) {
    return (
      <div className="loading-screen smooth-fade">
        <div className="loader-circle" />
      </div>
    );
  }

  // ✅ Main render
  return (
    <div className="home-container">
      <div className="glass-card2">
        <Logo />
      </div>

      <MoodBackground
  weather={weather}
  selectedBg={selectedBg}
 visualizerSettings={visualizerSettings}
  audioElement={audioRef.current} // Pass the audio element reference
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
        visualizerSettings={visualizerSettings}
    setVisualizerSettings={setVisualizerSettings}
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
  audioRef={audioRef} // Pass the ref down to BottomTray
/>

    <Toaster position="bottom-left" />


    </div>
  );
}

export default App;
