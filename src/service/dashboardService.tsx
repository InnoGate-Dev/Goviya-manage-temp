//get paid amount
// get pending payment amount

import { db } from "@/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";

export async function CalculteTotalAmount(status: string) {
  try {
    const q = query(
      collection(db, "harvest_notification"),
      where("status", "==", status),
    );
    const querySnapshot = await getDocs(q);
    let totalPrice = 0;
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      totalPrice += data.price || 0;
    });
    return totalPrice;
  } catch (error) {
    console.error("Error :", error);
    throw error;
  }
}

// stocks details
