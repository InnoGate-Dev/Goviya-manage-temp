import { db } from "@/firebase";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { getfarmerdeatailbyId } from "./farmerdetail";
import { getProductByName } from "./productService";

export async function getAllHarvestNotifications() {
  try {
    // Query only active notifications (isActive: true)
    const q = query(
      collection(db, "harvest_notification"),
      where("isActive", "==", true),
      where("status", "==", "Pending"),
    );
    const querySnapshot = await getDocs(q);
    const notifications = [];

    // Process each notification document
    for (const doc of querySnapshot.docs) {
      const notificationData = doc.data();

      // Get farmer details using the farmer_id
      let farmerDetails = null;
      if (notificationData.farmer_id) {
        try {
          farmerDetails = await getfarmerdeatailbyId(
            notificationData.farmer_id,
          );
        } catch (error) {
          console.error(
            `Error fetching farmer details for ID ${notificationData.farmer_id}:`,
            error,
          );
        }
      }

      let totalPrice = 0;
      let enhancedProducts = [];

      if (
        notificationData.products &&
        Array.isArray(notificationData.products)
      ) {
        for (const product of notificationData.products) {
          // Check if product and product.productName exist
          if (!product || !product.productName) {
            console.warn("Product missing name:", product);
            continue;
          }

          try {
            console.log("Fetching product details for:", product.productName);
            const productDetails = await getProductByName(product.productName);
            console.log("ProductDetails:", productDetails);

            const amount = parseFloat(product.amount) || 0;
            let price = 0;
            let productTotal = 0;

            if (productDetails && productDetails.price) {
              // Convert price from string to number
              price = parseFloat(productDetails.price);

              // Calculate product total if price is valid
              if (!isNaN(price) && !isNaN(amount)) {
                productTotal = amount * price;
                totalPrice += productTotal;
              }
            }

            // Add enhanced product with price details
            enhancedProducts.push({
              ...product,
              price: price,
              amount: amount,
              productTotal: productTotal,
              productDetails: productDetails,
            });

            console.log(
              `Product: ${product.productName}, Amount: ${amount}, Price: ${price}, Total: ${productTotal}`,
            );
          } catch (error) {
            console.error(
              `Error fetching product details for ${product.productName}:`,
              error,
            );
            // Still add the product even if fetching details failed
            enhancedProducts.push({
              ...product,
              price: 0,
              amount: parseFloat(product.amount) || 0,
              productTotal: 0,
              productDetails: null,
            });
          }
        }
      }

      console.log("Total Price for notification:", totalPrice);

      // Add notification with farmer details, enhanced products, and calculated total price
      notifications.push({
        id: doc.id,
        ...notificationData,
        products: enhancedProducts, // Replace original products with enhanced ones
        farmerDetails: farmerDetails,
        totalPrice: totalPrice, // Add the calculated total price
      });
    }

    return notifications;
  } catch (error) {
    console.error("Error getting harvest notifications:", error);
    throw error;
  }
}

export const UpdateHarvestNotificationStatus = async (
  notificationId: string,
  status: string,
) => {
  try {
    const notificationRef = doc(db, "harvest_notification", notificationId);
    await updateDoc(notificationRef, { status: status });
    console.log(
      `Notification status updated to ${status} for ID ${notificationId}`,
    );
  } catch (error) {
    console.error(
      `Error updating notification status for ID ${notificationId}:`,
      error,
    );
    throw error;
  }
};

export const GetTotalHarvestNotifications = async (): Promise<number> => {
  try {
    const notifications = await getAllHarvestNotifications();
    return notifications.length;
  } catch (error) {
    console.error("Error getting total harvest notifications:", error);
    return 0; // Return 0 if there's an error
  }
};

export const UpdateHarvestNotification = async (
  notificationId: string,
  updatedData: any,
) => {
  try {
    const notificationRef = doc(db, "harvest_notification", notificationId);
    await updateDoc(notificationRef, updatedData);
    console.log(`Notification updated for ID ${notificationId}`);
  } catch (error) {
    console.error(
      `Error updating notification for ID ${notificationId}:`,
      error,
    );
    throw error;
  }
};

export async function GetHarvestNotificationById(notificationId) {
  try {
    // console.log("notificationId:", notificationId);
    const docRef = doc(db, "harvest_notification", notificationId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      console.log("Notification not found");
      throw new Error("Notification not found");
    }

    const notificationData = docSnap.data();
    //  console.log("notificationData:", notificationData);
    // if (notificationData.isSystemAdded === true) {
    //   throw new Error("Document is system added and not allowed.");
    // }

    // Get farmer details
    let farmerDetails = null;
    if (notificationData.farmer_id) {
      try {
        farmerDetails = await getfarmerdeatailbyId(notificationData.farmer_id);
      } catch (error) {
        console.error(
          `Error fetching farmer details for ID ${notificationData.farmer_id}:`,
          error,
        );
      }
    }

    return {
      ...notificationData,
      farmerDetails,
    };
  } catch (error) {
    console.error("Error getting harvest notification by ID:", error);
    throw error;
  }
}
