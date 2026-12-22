import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// AmandeAl Firebase web config.
// Ye web config secret nahi hoti. Asal safety Admin login aur Firestore Rules se aati hai.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAQGgJkjUgyrIFbsh4sDmnRyx1td0FTjzU",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "amandeal.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "amandeal",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "amandeal.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "170306552743",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:170306552743:web:a36f9be159d0d943f2ec82",
  measurementId: "G-MZHD7DJMKN",
};

export const isFirebaseReady = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

export const app = isFirebaseReady ? initializeApp(firebaseConfig) : null;
export const auth = isFirebaseReady ? getAuth(app) : null;
export const db = isFirebaseReady ? getFirestore(app) : null;
