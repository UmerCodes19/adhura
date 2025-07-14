import { useEffect, useState } from 'react';
import './App.css';
import MoodBackground from './components/MoodBackground';
import QuoteBox from './components/QuoteBox';
import NavButton from './components/NavButton';
import TopBar from './components/TopBar';
import TimeCards from './components/TimeCards';
import WeatherEffects from './components/WeatherEffects';
import Logo from './components/Logo';
import { db } from './firebase';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import TaskTray from './components/TaskTray';
import BottomTray from './components/BottomTray';


function App() {
  const [weather, setWeather] = useState(null);
  const [selectedBg, setSelectedBg] = useState(null); 
  const [quoteMode, setQuoteMode] = useState('default');
  const [personalQuotes, setPersonalQuotes] = useState([]);
  
  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const userId = "demo-user"; // for future auth

  // Fetch tasks from Firestore
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "users", userId, "tasks"));
        const fetched = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setTasks(fetched);
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoadingTasks(false);
      }
    };
    fetchTasks();
  }, []);

  // Add, update, delete task handlers
  const addTask = async (task) => {
    const docRef = await addDoc(collection(db, "users", userId, "tasks"), task);
    setTasks(prev => [...prev, { ...task, id: docRef.id }]);
  };

  const updateTask = async (task) => {
    await updateDoc(doc(db, "users", userId, "tasks", task.id), task);
    setTasks(prev => prev.map(t => t.id === task.id ? task : t));
  };

  const deleteTask = async (id) => {
    await deleteDoc(doc(db, "users", userId, "tasks", id));
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  return (
    <div className="home-container">
      <div className="glass-card2"><Logo /></div>
      <MoodBackground weather={weather} selectedBg={selectedBg} key={selectedBg} />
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
        <div className="glass-card2"><QuoteBox mode={quoteMode} personalQuotes={personalQuotes} /></div>
        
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
