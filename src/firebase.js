import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBBYPpY7reGJSOGZDf2mo5GDLaXB2sUn2w",
  authDomain: "modeofvip-store.firebaseapp.com",
  projectId: "modeofvip-store",
  storageBucket: "modeofvip-store.firebasestorage.app",
  messagingSenderId: "1096704859648",
  appId: "1:1096704859648:web:2a2de456aa59c118b482e5",
  measurementId: "G-JEX4TLE504"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// THIS IS THE KEY LINE - MAKE SURE 'export' IS THERE
export const db = getFirestore(app);