import { db } from "@/firebase";
import {
  collection,
  doc,
  getDocs,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { getfarmerdeatailbyId } from "./farmerdetail";

export async function getAllHarvestNotifications() {
  try {
    // Query only active notifications (isActive: true)
    const q = query(
      collection(db, "harvest_notification"),
      where("isActive", "==", true),
    );

    const querySnapshot = await getDocs(q);
    const notifications = [];

    // Process each notification document
    for (const doc of querySnapshot.docs) {
      const notificationData = doc.data();

      // Get farmer details using the farmer_id
      let farmerDetails = null;
      if (notificationData.farmer_id) {
        try {
          farmerDetails = await getfarmerdeatailbyId(
            notificationData.farmer_id,
          );
        } catch (error) {
          console.error(
            `Error fetching farmer details for ID ${notificationData.farmer_id}:`,
            error,
          );
        }
      }

      // Add notification with farmer details
      notifications.push({
        id: doc.id,
        ...notificationData,
        farmerDetails: farmerDetails,
      });
    }

    // console.log(
    //   "Active harvest notifications with farmer details:",
    //   notifications,
    // );
    return notifications;
  } catch (error) {
    console.error("Error getting harvest notifications:", error);
    throw error;
  }
}

export const UpdateHarvestNotificationStatus = async (
  notificationId: string,
  status: string,
) => {
  try {
    const notificationRef = doc(db, "harvest_notification", notificationId);
    await updateDoc(notificationRef, { status: status });
    console.log(
      `Notification status updated to ${status} for ID ${notificationId}`,
    );
  } catch (error) {
    console.error(
      `Error updating notification status for ID ${notificationId}:`,
      error,
    );
    throw error;
  }
};

export const GetTotalHarvestNotifications = async (): Promise<number> => {
  try {
    const notifications = await getAllHarvestNotifications();
    return notifications.length;
  } catch (error) {
    console.error("Error getting total harvest notifications:", error);
    return 0; // Return 0 if there's an error
  }
};
