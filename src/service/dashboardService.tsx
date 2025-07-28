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
    //console.log("Fetching products and stock details...");

    // Get all products
    //console.log("Getting all products from 'product_data' collection");
    const productQuerySnapshot = await getDocs(collection(db, "product_data"));
    // console.log("Products fetched:", productQuerySnapshot.docs.length);

    if (!productQuerySnapshot || productQuerySnapshot.empty) {
      //   console.log("No products found");
      return [];
    }

    // Process products in parallel for better performance
    // console.log("Processing products in parallel...");
    const productPromises = productQuerySnapshot.docs.map(
      async (productDoc) => {
        const productData = productDoc.data();
        const productId = productDoc.id;
        //  console.log(`Processing product: ${productId}`);

        try {
          // Get stock for this product
          //  console.log(`Getting stock for product: ${productId}`);
          const stockQuery = query(
            collection(db, "product_stocks"),
            where("productId", "==", productId),
          );
          const stockQuerySnapshot = await getDocs(stockQuery);
          // console.log(
          //   `Stock fetched for product ${productId}:`,
          //   stockQuerySnapshot.docs.length,
          // );

          return {
            id: productId,
            ...productData,
            stock: stockQuerySnapshot.empty
              ? null
              : stockQuerySnapshot.docs[0].data(),
          };
        } catch (error) {
          // // console.error(
          //    `Error fetching stock for product ${productId}:`,
          //    error,
          //  );
          return {
            id: productId,
            ...productData,
            stock: null,
            error: "Failed to load stock data",
          };
        }
      },
    );

    // Wait for all product stock queries to complete
    // console.log("Waiting for all product stock queries to complete...");
    const productsWithStocks = await Promise.all(productPromises);
    //  console.log("All product stock queries completed.");
    //   console.log(productsWithStocks);
    return productsWithStocks;
  } catch (error) {
    // console.error("Error in GetAllProductsStocks:", error);
    throw new Error("Failed to fetch products and stock data");
  }
}
