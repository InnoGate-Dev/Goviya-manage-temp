import { db } from "../firebase";
import {
  collection,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  addDoc,
} from "firebase/firestore";

export const getAllAds = async () => {
  const querySnapshot = await getDocs(collection(db, "explore_ads"));
  return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

export const createAds = async (data: any) => {
  const docRef = await addDoc(collection(db, "explore_ads"), data);
  return docRef.id;
};

export const getAdsById = async (id: string) => {
  const userDoc = await getDoc(doc(db, "explore_ads", id));
  return userDoc.exists() ? { id, ...userDoc.data() } : null;
};

export const updateAds = async (id: string, updates: any) => {
  await updateDoc(doc(db, "explore_ads", id), updates);
};

export const deleteAds = async (id: string) => {
  await deleteDoc(doc(db, "explore_ads", id));
};

export const GetAdvertismentCount = async () => {
  const querySnapshot = await getAllAds();
  return querySnapshot.length;
};
