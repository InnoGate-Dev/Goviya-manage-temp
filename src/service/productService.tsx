// src/services/userService.ts
import { db } from "../firebase";
import {
  collection,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  addDoc,
  query,
} from "firebase/firestore";
import { CreateStock, DeleteStock } from "./stockMannagere";

export const getAllProducts = async () => {
  const querySnapshot = await getDocs(collection(db, "product_data"));
  return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

export const createProducts = async (data: Record<string, unknown>) => {
  const lowercasedData: Record<string, unknown> = {};

  for (const key in data) {
    if (Object.prototype.hasOwnProperty.call(data, key)) {
      const lowerKey = key.toLowerCase();
      const value = data[key];
      lowercasedData[lowerKey] =
        typeof value === "string" ? value.toLowerCase() : value;
    }
  }

  const docRef = await addDoc(collection(db, "product_data"), lowercasedData);
  await CreateStock(docRef.id, 0);
  return docRef.id;
};

export const getProductsById = async (id: string) => {
  const userDoc = await getDoc(doc(db, "product_data", id));
  return userDoc.exists() ? { id, ...userDoc.data() } : null;
};

export const updateProducts = async (id: string, updates: any) => {
  await updateDoc(doc(db, "product_data", id), updates);
};

export const deleteProducts = async (id: string) => {
  await DeleteStock(id);
  await deleteDoc(doc(db, "product_data", id));
};

export const GetTotalProducts = async () => {
  const querySnapshot = await getDocs(collection(db, "product_data"));
  return querySnapshot.docs.length;
};

export const getProductByName = async (name: string) => {
  console.log("Searching for product:", name);
  const searchName = name.toLowerCase();

  const q = query(collection(db, "product_data"));
  const querySnapshot = await getDocs(q);

  const matchingDoc = querySnapshot.docs.find((doc) => {
    const docData = doc.data();
    const docName = docData.name ? docData.name.toLowerCase() : "";
    return docName === searchName;
  });

  if (matchingDoc) {
    return { id: matchingDoc.id, ...matchingDoc.data() };
  }

  return null;
};
