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
  const querySnapshot = await getDocs(collection(db, "users"));
  return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

export const getnotificationById = async (id: string) => {
  const userDoc = await getDoc(doc(db, "users", id));
  return userDoc.exists() ? { id, ...userDoc.data() } : null;
};

export const updatenotificationStatus = async (id: string, updates: any) => {
  await updateDoc(doc(db, "users", id), updates);
};
