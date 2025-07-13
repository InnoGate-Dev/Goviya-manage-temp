import { db } from "@/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import { GetHarvestNotificationById } from "./harvestrequest";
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

const PayHarvestNotification = () => {};
const PayDriverAllcoation = () => {};
