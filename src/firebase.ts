// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getMessaging } from "firebase/messaging";
import { getFunctions, httpsCallable } from "firebase/functions";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional

export const firebaseConfig = {

  apiKey: "AIzaSyBPEzuccZLID9Yn_nPMMUaMmUte7gt_2dk",
  authDomain: "goviya-99c13.firebaseapp.com",
  projectId: "goviya-99c13",
  storageBucket: "goviya-99c13.firebasestorage.app",
  messagingSenderId: "539897832847",
  appId: "1:539897832847:web:2762adc45b2482edd497fa",
  measurementId: "G-Q9XKGNMG9C",
};

export const vapidKey =
  "BArs_hZIbxOk5II2aU7oZmZliDvZZWyWyDun8TlRnsb5TXuauIWhcI8lLF35EMx1LTsuTj383-1apO4aa0gvVjM";

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const messaging = getMessaging(app);
export const auth = getAuth(app);
export const db = getFirestore(app);

const functions = getFunctions(app);

export const sendNotification = async (
  fcmToken: string,
  title: string,
  body: string,
) => {
  const sendNotificationToUser = httpsCallable(
    functions,
    "sendNotificationToUser",
  );

  try {
    const result = await sendNotificationToUser({ fcmToken, title, body });
    console.log("Notification sent:", result.data);
  } catch (error) {
    console.error("Error sending notification:", error);
  }
};
