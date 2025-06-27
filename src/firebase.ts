// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBPEzuccZLID9Yn_nPMMUaMmUte7gt_2dk",
  authDomain: "goviya-99c13.firebaseapp.com",
  projectId: "goviya-99c13",
  storageBucket: "goviya-99c13.firebasestorage.app",
  messagingSenderId: "539897832847",
  appId: "1:539897832847:web:2762adc45b2482edd497fa",
  measurementId: "G-Q9XKGNMG9C",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export const auth = getAuth(app);
export const db = getFirestore(app);
