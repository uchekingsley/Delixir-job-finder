import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDkF7_BHFLZP6uwgC_et8Q06Stcmu1Unkg',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'delixir-job-finder.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'delixir-job-finder',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'delixir-job-finder.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '284536194203',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:284536194203:web:65c0fdbbfed11b856c323e',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-S8B5W2YCK5',
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);

