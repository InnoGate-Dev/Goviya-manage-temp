import { db } from "@/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import { GetHarvestNotificationById } from "./harvestrequest";
import { getDriverById } from "./driverService";

export const GetAllPickups = async () => {
  try {
    const q = query(
      collection(db, "driver_allocation"),
      where("isSystemAdded", "==", false),
      where("status", "==", "complete"),
    );
    const querySnapshot = await getDocs(q);
    const pendingPickups = [];

    const promises = querySnapshot.docs.map(async (doc) => {
      const docData = { id: doc.id, ...doc.data() };
      console.log("Pending pickup data", docData);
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
