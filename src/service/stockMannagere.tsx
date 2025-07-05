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
  where,
} from "firebase/firestore";
import { getProductsById } from "./productService";

export const CreateStock = async (productId: string, stockAmount: number) => {
  await addDoc(collection(db, "product_stocks"), {
    productId,
    stockAmount,
  });
};

export const UpdateStock = async (stockId: string, stockAmount: number) => {
  await updateDoc(doc(db, "product_stocks", stockId), {
    stockAmount,
  });
};

export const Getstock = async () => {
  const querysnapshot = await getDocs(collection(db, "product_stocks"));
  const stocks = querysnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));

  // Fetch product data for each stock item
  const stocksWithProductNames = await Promise.all(
    stocks.map(async (stock) => {
      if (stock.productId) {
        const product = await getProductsById(stock.productId);
        return {
          ...stock,
          productName: product?.name || "Unknown",
        };
      }
      return stock;
    }),
  );

  return stocksWithProductNames;
};

export const DeleteStock = async (Id: string) => {
  // Query for documents where productId field equals the passed Id
  const q = query(
    collection(db, "product_stocks"),
    where("productId", "==", Id),
  );

  const querySnapshot = await getDocs(q);

  // Delete all matching documents
  const deletePromises = querySnapshot.docs.map((doc) => deleteDoc(doc.ref));
  await Promise.all(deletePromises);
};
