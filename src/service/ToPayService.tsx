import { db } from "@/firebase";
import {
  collection,
  doc,
  getDocs,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import {
  GetHarvestNotificationById,
  UpdateHarvestNotificationStatus,
} from "./harvestrequest";
import { getDriverById } from "./driverService";

export const GetAllPendingPayments = async () => {
  try {
    const q = query(
      collection(db, "driver_allocation"),
      where("status", "==", "picked"),
    );
    const querySnapshot = await getDocs(q);
    const pendingPickups = [];

    // Process each document and fetch related data
    const promises = querySnapshot.docs.map(async (doc) => {
      const docData = { id: doc.id, ...doc.data() };
      console.log("Pending pickup data", docData);
      // Fetch driver and notification data in parallel
      const [driverData, notificationData] = await Promise.all([
        getDriverById(docData.driverId),
        GetHarvestNotificationById(docData.notificationId),
      ]);

      return {
        ...docData,
        driver: driverData,
        notification: notificationData,
      };
    });

    // Wait for all promises to resolve
    const results = await Promise.all(promises);
    pendingPickups.push(...results);

    return pendingPickups;
  } catch (error) {
    console.error("Error in GetAllPendingPickups:", error);
    throw error;
  }
};

export const PayHarvestNotificationStateUpdate = async (
  notificationId: string,
) => {
  UpdateHarvestNotificationStatus(notificationId, "paid");
  try {
    const notificationRef = doc(db, "harvest_notification", notificationId);
    await updateDoc(notificationRef, { isComplete: true });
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
export const PayDriverAllcoationStateUpdate = async (
  notificationId: string,
) => {
  try {
    const q = query(
      collection(db, "driver_allocation"),
      where("notificationId", "==", notificationId),
    );
    const querySnapshot = await getDocs(q);

    const updatePromises = querySnapshot.docs.map(async (docSnapshot) => {
      const docRef = doc(db, "driver_allocation", docSnapshot.id);
      await updateDoc(docRef, { status: "complete" });
    });

    await Promise.all(updatePromises);
  } catch (error) {
    console.error(
      `Error updating driver allocation status of ${notificationId}:`,
      error,
    );
    throw error;
  }
};
