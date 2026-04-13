import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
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
export const db = getFirestore(app);
export default app;
