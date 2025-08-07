// Firebase Cloud Messaging Service Worker
console.log("[FCM SW] Starting Firebase messaging service worker");

// Import Firebase scripts
importScripts(
  "https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js",
);
importScripts(
  "https://www.gstatic.com/firebasejs/9.23.0/firebase-messaging-compat.js",
);

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBPEzuccZLID9Yn_nPMMUaMmUte7gt_2dk",
  authDomain: "goviya-99c13.firebaseapp.com",
  projectId: "goviya-99c13",
  storageBucket: "goviya-99c13.firebasestorage.app",
  messagingSenderId: "539897832847",
  appId: "1:539897832847:web:2762adc45b2482edd497fa",
};

try {
  // Initialize Firebase
  firebase.initializeApp(firebaseConfig);
  console.log("[FCM SW] Firebase initialized successfully");

  // Initialize Firebase Cloud Messaging
  const messaging = firebase.messaging();
  console.log("[FCM SW] Firebase messaging initialized");

  // Handle background messages
  messaging.onBackgroundMessage((payload) => {
    console.log("[FCM SW] Received background message:", payload);

    try {
      const notificationTitle =
        payload.notification?.title || "New Notification";
      const notificationOptions = {
        body: payload.notification?.body || "You have a new message",
        icon: "/favicon.ico",
        badge: "/favicon.ico",
        tag: "goviya-notification",
        data: {
          ...payload.data,
          url: payload.data?.url || "/",
          timestamp: Date.now(),
          type: payload.data?.type || "info",
          farmerName: payload.data?.farmerName,
          location: payload.data?.location,
          notificationId: payload.data?.notificationId,
        },
        requireInteraction: payload.data?.type === "harvest_notification",
        actions: [
          {
            action: "open",
            title:
              payload.data?.type === "harvest_notification"
                ? "View Harvest"
                : "Open App",
          },
          {
            action: "close",
            title: "Close",
          },
        ],
        vibrate:
          payload.data?.type === "harvest_notification"
            ? [200, 100, 200]
            : [100],
      };

      return self.registration.showNotification(
        notificationTitle,
        notificationOptions,
      );
    } catch (error) {
      console.error("[FCM SW] Error showing notification:", error);
    }
  });
} catch (error) {
  console.error("[FCM SW] Error initializing Firebase:", error);
}

// Handle notification click
self.addEventListener("notificationclick", (event) => {
  console.log("[FCM SW] Notification click received:", event);

  event.notification.close();

  if (event.action === "close") {
    return;
  }

  const urlToOpen = event.notification.data?.url || "/";

  event.waitUntil(
    clients
      .matchAll({
        type: "window",
        includeUncontrolled: true,
      })
      .then((clientList) => {
        // Check if there's already a window open
        for (const client of clientList) {
          if (client.url.includes(self.location.origin) && "focus" in client) {
            // Send notification data to the client for toast display
            client.postMessage({
              type: "BACKGROUND_NOTIFICATION_CLICKED",
              data: event.notification.data,
            });
            return client.focus();
          }
        }

        // Open new window if none exists
        if (clients.openWindow) {
          return clients.openWindow(urlToOpen);
        }
      })
      .catch((error) => {
        console.error("[FCM SW] Error handling notification click:", error);
      }),
  );
});

// Service Worker lifecycle events
self.addEventListener("install", (event) => {
  console.log("[FCM SW] Service worker installing");
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  console.log("[FCM SW] Service worker activating");
  event.waitUntil(self.clients.claim());
});

console.log("[FCM SW] Service worker setup complete");
