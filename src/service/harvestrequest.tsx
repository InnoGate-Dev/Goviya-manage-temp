import { db } from "@/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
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

    console.log(
      "Active harvest notifications with farmer details:",
      notifications,
    );
    return notifications;
  } catch (error) {
    console.error("Error getting harvest notifications:", error);
    throw error;
  }
}
