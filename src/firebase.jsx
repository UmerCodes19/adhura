// src/firebase.js
import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut,
  setPersistence,
  browserSessionPersistence,
  signInWithRedirect
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyCK518PPV37kM4jFlNVJvtIA1JYoXlc7FU",
  authDomain: "adhura-1d1ac.firebaseapp.com",
  projectId: "adhura-1d1ac",
  storageBucket: "adhura-1d1ac.appspot.com",
  messagingSenderId: "718240764138",
  appId: "1:718240764138:web:21230913a856ff02a08793"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
// Set persistence immediately after auth initialization
setPersistence(auth, browserSessionPersistence)
  .catch((error) => {
    console.error("Persistence error:", error);
  });

const provider = new GoogleAuthProvider();
const db = getFirestore(app); 
const storage = getStorage(app);

export { auth, provider, signInWithPopup, signOut, signInWithRedirect, db, storage };