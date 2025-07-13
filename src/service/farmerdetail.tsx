import exp from "constants";
import { db } from "../firebase";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";

export const getAllFarmerDetail = async () => {
  const querySnapshot = await getDocs(collection(db, "user_data"));
  return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

export const getfarmerdeatailbyId = async (id: string) => {
  try {
    const docRef = doc(db, "user_data", id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      console.log("No farmer found with ID:", id);
      return null;
    }
  } catch (error) {
    console.error("Error fetching farmer details:", error);
    throw error;
  }
};

export const GetTotalFarmer = async () => {
  const querySnapshot = await getDocs(collection(db, "user_data"));
  return querySnapshot.docs.length;
};
