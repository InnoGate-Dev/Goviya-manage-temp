// src/hooks/useNotification.ts
import { useEffect, useState } from "react";
import { getToken, onMessage } from "firebase/messaging";
import { messaging, vapidKey } from "../firebase";
import { addFCMToken } from "@/service/notificationService";
import { handleFCMNotification } from "@/utils/notificationToast";

export const useNotification = () => {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let unsubscribe: (() => void) | null = null;

    const initializeNotifications = async () => {
      try {
        // console.log("🚀 Initializing notifications...");

        // Check if notifications are supported
        if (!("Notification" in window)) {
          throw new Error("This browser does not support notifications");
        }

        // Check if service workers are supported
        if (!("serviceWorker" in navigator)) {
          throw new Error("This browser does not support service workers");
        }

        // Wait for service worker to be ready
        await navigator.serviceWorker.ready;
        //  console.log("✅ Service worker is ready");

        // Request permission
        let permission = Notification.permission;

        if (permission === "default") {
          //   console.log("📝 Requesting notification permission...");
          permission = await Notification.requestPermission();
        }

        if (permission === "granted") {
          // console.log("✅ Notification permission granted");

          try {
            // Get FCM token
            //  console.log("🔑 Getting FCM token...");
            const currentToken = await getToken(messaging, {
              vapidKey,
            });

            if (currentToken) {
              //   console.log("✅ FCM Token retrieved successfully");

              const userId = sessionStorage.getItem("admin-user-id");
              if (userId) {
                //   console.log("💾 Saving FCM token to database...");
                await addFCMToken(currentToken, userId);
                // console.log(
                //   "✅ FCM Token saved successfully for user:",
                //   userId,
                // );
              } else {
                // console.warn("⚠️ No admin user ID found in session storage");
                // console.log(
                //   "Available session storage keys:",
                //   Object.keys(sessionStorage),
                // );
              }
            } else {
              //  console.warn("⚠️ No FCM registration token available");
            }

            // Set up foreground message handling
            console.log("📱 Setting up foreground message handler...");
            unsubscribe = onMessage(messaging, (payload) => {
              console.log("📨 Foreground message received:", payload);

              // Use enhanced toast notification system
              handleFCMNotification(payload);
            });

            setIsReady(true);
            setError(null);
            //  console.log("🎉 Notification system initialized successfully");
          } catch (tokenError) {
            console.error("❌ Error getting FCM token:", tokenError);
            setError(`Failed to get FCM token: ${tokenError.message}`);
          }
        } else {
          const errorMsg = "Notification permission denied by user";
          //   console.warn("⚠️", errorMsg);
          setError(errorMsg);
        }
      } catch (initError) {
        //   console.error("❌ Error initializing notifications:", initError);
        setError(`Initialization failed: ${initError.message}`);
      }
    };

    // Add a small delay to ensure the app is fully loaded
    const timeoutId = setTimeout(initializeNotifications, 1000);

    return () => {
      clearTimeout(timeoutId);
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  return { isReady, error };
};
