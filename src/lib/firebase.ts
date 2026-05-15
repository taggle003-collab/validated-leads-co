import { initializeApp } from "firebase/app";
import {
  getAuth,
  browserLocalPersistence,
  setPersistence,
  indexedDBLocalPersistence,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCsNY7lvnDR_8Im1kwcP3OZvwhsz63zGMM",
  authDomain: "validator-757ba.firebaseapp.com",
  projectId: "validator-757ba",
  storageBucket: "validator-757ba.firebasestorage.app",
  messagingSenderId: "121705682759",
  appId: "1:121705682759:web:89aa03fa0afccfec22de62",
  measurementId: "G-5YG48HW3JW",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
// Persist the session across tabs and browser restarts. Users stay signed
// in indefinitely until they explicitly log out (or until the inactivity
// watcher in AuthContext signs them out).
//
// We export `authReady` so consumers (AuthContext) can wait for persistence
// to be applied BEFORE attaching `onAuthStateChanged`. Without this, the
// first auth state callback can fire with `null` on a cold load and cause
// protected routes to bounce the user to /login even though they have a
// saved session.
export const authReady: Promise<void> = setPersistence(auth, indexedDBLocalPersistence)
  .catch(() => setPersistence(auth, browserLocalPersistence))
  .catch(() => {
    // Last-resort: keep going even if persistence can't be set (e.g. private
    // mode with storage disabled). Session will then be in-memory only.
  })
  .then(() => undefined);
export const db = getFirestore(app);
export default app;
