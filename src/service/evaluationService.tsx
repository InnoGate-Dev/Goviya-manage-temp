import { db } from "@/firebase";
import { collection, getDocs, query } from "firebase/firestore";
import { getDriverById } from "./driverService";
import { GetHarvestNotificationById } from "./harvestrequest";
import { getfarmerdeatailbyId } from "./farmerdetail";

export const GetReciveharvest = async () => {
  const q = query(collection(db, "Recievd_Harvest"));
  const querySnapshot = await getDocs(q);

  const harvests = await Promise.all(
    querySnapshot.docs.map(async (doc) => {
      const recivedData = {
        id: doc.id,
        ...doc.data(),
      };

      const [driver, notification, farmer] = await Promise.all([
        getDriverById(recivedData.driverId),
        GetHarvestNotificationById(recivedData.notificationDocId),
        getfarmerdeatailbyId(recivedData.farmerId),
      ]);

      return {
        ...recivedData,
        driver,
        notification,
        farmer,
      };
    }),
  );

  return harvests;
};
