import { db } from "../firebase";
import { collection, getDocs } from "firebase/firestore";

export const getAllFarmerDetail = async () => {
  const querySnapshot = await getDocs(collection(db, "user_data"));
  return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};
