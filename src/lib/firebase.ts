import { initializeApp } from "firebase/app";
import {
  getAuth,
  browserLocalPersistence,
  browserSessionPersistence,
  inMemoryPersistence,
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
type AuthPersistenceMode = "local" | "session";

const AUTH_PERSISTENCE_KEY = "authPersistenceMode_v1";

const readSavedPersistenceMode = (): AuthPersistenceMode => {
  try {
    return localStorage.getItem(AUTH_PERSISTENCE_KEY) === "session" ? "session" : "local";
  } catch {
    return "local";
  }
};

const writeSavedPersistenceMode = (mode: AuthPersistenceMode) => {
  try {
    localStorage.setItem(AUTH_PERSISTENCE_KEY, mode);
  } catch {}
};

const applyPersistenceMode = async (mode: AuthPersistenceMode) => {
  if (mode === "session") {
    await setPersistence(auth, browserSessionPersistence).catch(() => setPersistence(auth, inMemoryPersistence));
    return;
  }

  await setPersistence(auth, indexedDBLocalPersistence)
    .catch(() => setPersistence(auth, browserLocalPersistence))
    .catch(() => setPersistence(auth, browserSessionPersistence))
    .catch(() => setPersistence(auth, inMemoryPersistence));
};

// Apply the user's saved persistence choice before consumers subscribe to auth.
// Default is "Remember me" enabled, so normal revisits keep users signed in.
export const authReady: Promise<void> = applyPersistenceMode(readSavedPersistenceMode()).then(() => undefined);

export const getSavedRememberPreference = () => readSavedPersistenceMode() !== "session";

export const setAuthRememberPreference = async (rememberMe: boolean) => {
  const mode: AuthPersistenceMode = rememberMe ? "local" : "session";
  writeSavedPersistenceMode(mode);
  await applyPersistenceMode(mode);
};
export const db = getFirestore(app);
export default app;
