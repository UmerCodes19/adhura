// hooks/useTasks.js
import { useEffect, useState } from 'react';
import { db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export default function useTasks(user) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true); // 🟡 Add loading flag

  useEffect(() => {
    const loadTasks = async () => {
      setLoading(true);

      if (user) {
        const docRef = doc(db, 'tasks', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setTasks(docSnap.data().items || []);
        } else {
          setTasks([]);
        }
      } else {
        const local = localStorage.getItem('tasks');
        setTasks(local ? JSON.parse(local) : []);
      }

      setLoading(false); // ✅ Done loading
    };

    loadTasks();
  }, [user]);

  const saveTasks = async (newTasks) => {
    setTasks(newTasks);

    if (user) {
      await setDoc(doc(db, 'tasks', user.uid), {
        items: newTasks,
      });
    } else {
      localStorage.setItem('tasks', JSON.stringify(newTasks));
    }
  };

  // ❗️Only return tasks when ready
  return [loading ? [] : tasks, saveTasks];
}
