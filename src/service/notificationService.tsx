import { db } from "@/firebase";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  writeBatch,
} from "firebase/firestore";

export const addFCMToken = async (token: string, docId: string) => {
  try {
    const docRef = doc(db, "admin_data", docId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      console.error("Document not found:", docId);
      return; // Or throw new Error("Document not found");
    }

    //  console.log("Document data:", docSnap.data());

    await updateDoc(docRef, {
      fcm_token: token,
    });

    console.log("FCM token updated successfully.");
  } catch (error) {
    console.error("Error adding FCM token:", error);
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
