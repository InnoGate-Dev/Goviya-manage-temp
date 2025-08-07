import { db } from "@/firebase";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  writeBatch,
  addDoc,
} from "firebase/firestore";

export const addFCMToken = async (token: string, docId: string | null) => {
  try {
    if (!docId) {
      throw new Error("Document ID is required");
    }

    const docRef = doc(db, "admin_users", docId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      console.error("Document not found:", docId);
      throw new Error("Admin user document not found");
    }

    await updateDoc(docRef, {
      fcm_token: token,
      token_updated_at: new Date().toISOString(),
    });

    console.log("FCM token updated successfully for user:", docId);
  } catch (error) {
    console.error("Error adding FCM token:", error);
    throw error;
  }
};

export const markNotificationAsRead = async (notificationId: string) => {
  try {
    const notificationRef = doc(db, "admin_notification", notificationId);
    await updateDoc(notificationRef, {
      isRead: true,
    });
    console.log("Notification marked as read successfully");
  } catch (error) {
    console.error("Error marking notification as read:", error);
    throw error;
  }
};

// Function to mark all notifications as read
export const markAllNotificationsAsRead = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "admin_notification"));
    const batch = writeBatch(db);

    querySnapshot.docs.forEach((doc) => {
      if (!doc.data().isRead) {
        batch.update(doc.ref, { isRead: true });
      }
    });

    await batch.commit();
    console.log("All notifications marked as read successfully");
  } catch (error) {
    console.error("Error marking all notifications as read:", error);
    throw error;
  }
};

// Function to delete a notification
export const deleteNotification = async (notificationId: string) => {
  try {
    const notificationRef = doc(db, "admin_notification", notificationId);
    await deleteDoc(notificationRef);
    console.log("Notification deleted successfully");
  } catch (error) {
    console.error("Error deleting notification:", error);
    throw error;
  }
};

// Your existing getAllNotifications function (for reference)
export const getAllNotifications = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "admin_notification"));
    const notifications = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    return notifications;
  } catch (error) {
    console.error("Error getting notifications:", error);
    return [];
  }
};

// Function to send a test notification
export const sendTestNotification = async () => {
  try {
    const testNotification = {
      title: "Test Notification",
      message: "This is a test notification to verify the system is working.",
      timestamp: new Date().toISOString(),
    };

    await addDoc(collection(db, "harvest_notification"), testNotification);
    console.log("Test notification sent successfully");
  } catch (error) {
    console.error("Error sending test notification:", error);
    throw error;
  }
};
