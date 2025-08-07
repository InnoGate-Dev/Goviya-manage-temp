import { db } from "@/firebase";
import {
  collection,
  getDocs,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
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
      //console.log("Pending pickup data", docData);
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

export const UpdateStockbyName = async (name: string, amount: number) => {
  try {
    const productQuery = query(
      collection(db, "product_data"),
      where("name", "==", name),
    );
    const productQuerySnapshot = await getDocs(productQuery);

    if (productQuerySnapshot.empty) {
      throw new Error("No product found with that name");
    }

    const productDoc = productQuerySnapshot.docs[0];
    const productId = productDoc.id;

    const stockQuery = query(
      collection(db, "product_stocks"),
      where("productId", "==", productId),
    );
    const stockQuerySnapshot = await getDocs(stockQuery);

    if (stockQuerySnapshot.empty) {
      throw new Error("No stock data found for this product");
    }

    const stockDoc = stockQuerySnapshot.docs[0];
    const currentStockAmount = stockDoc.data().stockAmount || 0;
    const newStockAmount = currentStockAmount + amount;

    await updateDoc(stockDoc.ref, {
      stockAmount: newStockAmount,
    });

    const updatedStock = {
      ...stockDoc.data(),
      stockAmount: newStockAmount,
    };

    return updatedStock;
  } catch (error) {
    console.error("Error in updateStockbyName:", error);
    throw error;
  }
};
