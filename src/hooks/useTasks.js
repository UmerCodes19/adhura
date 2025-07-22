// hooks/useTasks.js
import { useState, useEffect } from 'react';
import { collection, doc, getDocs, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

const useTasks = (user) => {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    if (!user) {
      const localTasks = localStorage.getItem('adhura-tasks-local');
      if (localTasks) setTasks(JSON.parse(localTasks));
      return;
    }

    const tasksRef = collection(db, 'users', user.uid, 'tasks');
    const unsubscribe = onSnapshot(tasksRef, async (snapshot) => {
      const loadedTasks = await Promise.all(snapshot.docs.map(async (taskDoc) => {
        // Get submissions for this task
        const submissionsRef = collection(db, 'users', user.uid, 'tasks', taskDoc.id, 'submissions');
        const submissionsSnap = await getDocs(submissionsRef);
        const submissions = submissionsSnap.docs.map(subDoc => ({
          id: subDoc.id,
          ...subDoc.data()
        }));

        return {
          id: taskDoc.id,
          ...taskDoc.data(),
          submissions
        };
      }));
      setTasks(loadedTasks);
    });

    return () => unsubscribe();
  }, [user]);

  const saveTasks = (newTasks) => {
    setTasks(newTasks);
    if (!user) {
      localStorage.setItem('adhura-tasks-local', JSON.stringify(newTasks));
    }
  };

  return [tasks, saveTasks];
};

export default useTasks;