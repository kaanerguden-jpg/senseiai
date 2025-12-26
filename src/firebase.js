import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// TODO: Sensei AI Firebase Configuration
// 1. Visit console.firebase.google.com
// 2. Create a project and add a Web App
// 3. Copy the 'firebaseConfig' object and paste it here
const firebaseConfig = {
  apiKey: "AIzaSyCV6NWSuMFH0m4jyXu3lQgsHDqjr69rhVQ",
  authDomain: "senseiai-d19d7.firebaseapp.com",
  projectId: "senseiai-d19d7",
  storageBucket: "senseiai-d19d7.firebasestorage.app",
  messagingSenderId: "148022791958",
  appId: "1:148022791958:web:253d2e73a780c18f39ca37",
  measurementId: "G-7KQ1K2F6XF"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
