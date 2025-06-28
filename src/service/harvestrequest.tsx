// src/services/userService.ts
import { db } from "../firebase";
import {
  collection,
  getDocs,
  getDoc,
  doc,
  updateDoc,
} from "firebase/firestore";

export const getAllnotifications = async () => {
  const querySnapshot = await getDocs(collection(db, "harvest_notification"));
  return querySnapshot.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .filter((doc) => doc.isActive === true);
};
