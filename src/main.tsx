import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { getMessaging, onMessage } from "firebase/messaging";
import { initializeApp } from "firebase/app";
import { firebaseConfig } from "./firebase.ts";
import { handleFCMNotification } from "./utils/notificationToast";

// Initialize Firebase app
const app = initializeApp(firebaseConfig);

// Register service worker and set up messaging
if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      // First test with simple service worker
      console.log("Testing simple service worker first...");
      const testRegistration = await navigator.serviceWorker.register(
        "/test-sw.js",
        { scope: "/" },
      );
      console.log("✅ Test service worker registered:", testRegistration);

      // Now try Firebase service worker
      console.log("Registering Firebase service worker...");
      const registration = await navigator.serviceWorker.register(
        "/firebase-messaging-sw.js",
        { scope: "/" },
      );

      //console.log("✅ Firebase Service Worker registered:", registration);

      // Wait for service worker to be ready
      await navigator.serviceWorker.ready;

      // Initialize Firebase messaging
      const messaging = getMessaging(app);

      // Handle foreground messages
      onMessage(messaging, (payload) => {
        // console.log("📨 Foreground message received:", payload);

        // Use enhanced toast notification system
        handleFCMNotification(payload);
      });
    } catch (error) {
      // console.error("❌ Service Worker registration failed:", error);

      if (error.message.includes("script evaluation failed")) {
        //  console.error("💡 Syntax error in service worker file");
      } else if (error.message.includes("network error")) {
        // console.error("💡 Network error - check file path and connection");
      }
    }
  });
} else {
  console.warn("⚠️ Service workers not supported");
}

// Listen for messages from service worker (background notification clicks)
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.addEventListener("message", (event) => {
    // console.log("📨 Message from service worker:", event.data);

    if (event.data?.type === "BACKGROUND_NOTIFICATION_CLICKED") {
      const notificationData = event.data.data;
      // console.log("🔔 Background notification was clicked:", notificationData);

      // Show toast notification when user clicks background notification
      import("./utils/notificationToast").then(({ handleFCMNotification }) => {
        handleFCMNotification({
          notification: {
            title: "Notification Opened",
            body: "You opened a background notification",
          },
          data: notificationData,
        });
      });
    }
  });
}

// Mount the app
createRoot(document.getElementById("root")!).render(<App />);
