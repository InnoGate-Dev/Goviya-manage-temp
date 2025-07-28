import { db } from "@/firebase";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  query,
  where,
} from "firebase/firestore";
import { UpdateStockbyName } from "./updateSystemService";

interface HarvestAmount {
  referenceNumber: string;
  farmer: string;
  products: ProductData[];
  notificationDocId: string;
  driverId: string;
  farmerId: string;
}

interface ProductData {
  productName: string;
  estimatedAmount: number;
  actualAmount: number;
  price: number;
}

// Save actual product amount
export const AddToSystem = async (data: HarvestAmount) => {
  // Add to Recievd_Harvest collection
  console.log("Data for save :", data);
  await addDoc(collection(db, "Recievd_Harvest"), data);

  for (const product of data.products) {
    UpdateStockbyName(product.productName, product.actualAmount);
  }

  // ✅ Update `harvest_notification` using document ID
  const notificationRef = doc(
    db,
    "harvest_notification",
    data.notificationDocId,
  );
  const notificationSnap = await getDoc(notificationRef);
  if (notificationSnap.exists()) {
    await updateDoc(notificationRef, {
      isSystemAdded: true,
    });
  }

  const driverAllocationQuery = query(
    collection(db, "driver_allocation"),
    where("notificationId", "==", data.notificationDocId),
  );

  const allocationSnapshot = await getDocs(driverAllocationQuery);

  for (const docSnap of allocationSnapshot.docs) {
    await updateDoc(docSnap.ref, {
      isSystemAdded: true,
    });
  }
};

//get data for conparison
export const getHarvestData = async () => {
  const querySnapshot = await getDocs(collection(db, "Recievd_Harvest"));
  return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};
