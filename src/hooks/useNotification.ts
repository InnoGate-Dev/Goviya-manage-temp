// src/hooks/useNotification.ts
import { useEffect } from "react";
import { getToken, onMessage } from "firebase/messaging";
import { messaging } from "../firebase";
import { addFCMToken } from "@/service/notificationService";

export const useNotification = () => {
  useEffect(() => {
    const requestPermissionAndGetToken = async () => {
      const permission = await Notification.requestPermission();

      if (permission === "granted") {
        try {
          const currentToken = await getToken(messaging, {
            vapidKey:
              "BArs_hZIbxOk5II2aU7oZmZliDvZZWyWyDun8TlRnsb5TXuauIWhcI8lLF35EMx1LTsuTj383-1apO4aa0gvVjM",
          });

          if (currentToken) {
            await addFCMToken(
              currentToken,
              sessionStorage.getItem("admin-user-id"),
            );
            console.log("FCM Token:", currentToken);
            // TODO: Save this token to Firestore via API call or Firebase SDK
          } else {
            console.warn("No registration token available.");
          }
        } catch (err) {
          console.error("An error occurred while retrieving token. ", err);
        }
      }
    };

    requestPermissionAndGetToken();

    // Handle foreground messages
    const unsubscribe = onMessage(messaging, (payload) => {
      console.log("Message received. ", payload);
      alert(`📢 ${payload.notification?.title}\n${payload.notification?.body}`);
    });

    return () => {
      unsubscribe();
    };
  }, []);
};
