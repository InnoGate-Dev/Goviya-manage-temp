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

export async function GetAllProductsStocks() {
  try {
    const productQuerySnapshot = await getDocs(collection(db, "product_data"));

    if (productQuerySnapshot.empty) {
      return [];
    }

    const productsWithStocks = [];

    for (const productDoc of productQuerySnapshot.docs) {
      const productData = productDoc.data();
      const productId = productDoc.id;

      const stockQuery = query(
        collection(db, "product_stocks"),
        where("productId", "==", productId),
      );
      const stockQuerySnapshot = await getDocs(stockQuery);

      const productWithStock = {
        id: productId,
        ...productData,
        stock: stockQuerySnapshot.empty
          ? null
          : stockQuerySnapshot.docs[0].data(),
      };

      productsWithStocks.push(productWithStock);
    }

    return productsWithStocks;
  } catch (error) {
    console.error("Error in GetAllProductsStocks:", error);
    throw error;
  }
}
