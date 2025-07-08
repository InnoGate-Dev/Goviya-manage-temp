import { db } from "@/firebase";
import {
  collection,
  doc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { getfarmerdeatailbyId } from "./farmerdetail";
import { getProductByName } from "./productService";
import { UpdateHarvestNotificationStatus } from "./harvestrequest";

export async function getApprovedHarvestNotifications() {
  try {
    // Query only active notifications (isActive: true)
    const q = query(
      collection(db, "harvest_notification"),
      where("isActive", "==", true),
      where("status", "==", "Approved"),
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

export const allocateDriver = async (
  notificationId: string,
  driverId: string,
): Promise<void> => {
  try {
    const driverAllocationRef = doc(db, "driver_allocation", notificationId);
    await setDoc(driverAllocationRef, {
      // Using setDoc instead of updateDoc as it might be a new document
      notificationId: notificationId,
      driverId: driverId,
    });
    await UpdateHarvestNotificationStatus(notificationId, "Driver Allocated"); // Added await
  } catch (error) {
    console.error("Error allocating driver:", error);
    throw error;
  }
};

export const updateDriverAllocation = async (
  notificationId: string,
  driverId: string,
): Promise<void> => {
  try {
    const driverAllocationRef = doc(db, "driver_allocation", notificationId);
    await updateDoc(driverAllocationRef, {
      driverId: driverId, // Removed redundant notificationId as it's the document ID
    });
  } catch (error) {
    console.error("Error updating driver allocation:", error);
    throw error;
  }
};

export const GetDriverAllocatedNotifi = async () => {
  try {
    // Query only active notifications (isActive: true)
    const q = query(
      collection(db, "harvest_notification"),
      where("isActive", "==", true),
      where("status", "==", "Driver Allocated"),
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
};
