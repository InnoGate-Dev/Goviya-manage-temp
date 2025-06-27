import { db } from "@/firebase";
import { collection, getDocs } from "firebase/firestore";

export const getBankDetails = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "bank_details"));
    return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error getting bank details:", error);
    throw new Error("Failed to get bank details");
  }
};
