// Import des fonctions Firebase
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAxoD1NqDlc3IgTRKooGgB7utuL8dGFNVE",
  authDomain: "immoapps-e4834.firebaseapp.com",
  projectId: "immoapps-e4834",
  storageBucket: "immoapps-e4834.firebasestorage.app",
  messagingSenderId: "622623059942",
  appId: "1:622623059942:android:19994cdd62fb3a5ce6b027"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
