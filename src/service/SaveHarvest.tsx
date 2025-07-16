import { db } from "@/firebase";
import {
  addDoc,
  collection,
  getDocs,
  query,
  updateDoc,
  where,
} from "firebase/firestore";

interface HarvestAmount {
  referenceNumber: string;
  farmer: string;
  products: ProductData[];
  //totalActualAmount: number;
}

interface ProductData {
  productName: string;
  estimatedAmount: number;
  actualAmount: number;
  price: number;
}

//save actual product amount
export const AddToSystem = async (data: HarvestAmount) => {
  await addDoc(collection(db, "Recievd_Harvest"), data);

  const notificationQuery = query(
    collection(db, "harvest_notification"),
    where("referenceNumber", "==", data.referenceNumber),
  );

  const querySnapshot = await getDocs(notificationQuery);

  for (const docSnap of querySnapshot.docs) {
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
