// services/driverService.ts
import { db } from "@/firebase";
import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  Timestamp,
  DocumentData,
  QueryDocumentSnapshot,
  where,
} from "firebase/firestore";

// Driver type definition
export interface DriverType {
  id?: string;
  name: string;
  phone: string;
  plate_no: string;
  added_by?: string;
  added_at?: Date | Timestamp;
  status?: "active" | "inactive";
}

// Collection reference
const COLLECTION_NAME = "driver_data";
const driversCollection = collection(db, COLLECTION_NAME);

/**
 * Fetch all drivers from Firestore
 */
export const fetchDrivers = async (): Promise<DriverType[]> => {
  try {
    const q = query(driversCollection, orderBy("added_at", "desc"));
    const querySnapshot = await getDocs(q);

    const drivers: DriverType[] = [];
    querySnapshot.forEach((doc: QueryDocumentSnapshot<DocumentData>) => {
      const data = doc.data();
      drivers.push({
        id: doc.id,
        name: data.name,
        phone: data.phone,
        plate_no: data.plate_no,
        added_by: data.added_by,
        added_at: data.added_at?.toDate() || null,
        status: data.status || "active",
      });
    });

    return drivers;
  } catch (error) {
    console.error("Error fetching drivers:", error);
    throw new Error("Failed to fetch drivers");
  }
};

/**
 * Create a new driver in Firestore
 */
export const createDriver = async (
  driverData: Omit<DriverType, "id">,
): Promise<string> => {
  try {
    const existingDriver = await getDocs(
      query(driversCollection, where("plate_no", "==", driverData.plate_no)),
    );

    if (!existingDriver.empty) {
      throw new Error("Plate number already exists");
    }

    const docData = {
      name: driverData.name,
      phone: driverData.phone,
      plate_no: driverData.plate_no,
      added_by: driverData.added_by,
      added_at: Timestamp.now(),
      status: driverData.status || "active",
    };

    const docRef = await addDoc(driversCollection, docData);
    return docRef.id;
  } catch (error) {
    console.error("Error creating driver:", error);
    throw error; // Re-throw the error for handling by calling function.
  }
};

/**
 * Update an existing driver in Firestore
 */
export const updateDriver = async (
  driverId: string,
  updates: Partial<Omit<DriverType, "id" | "added_at" | "added_by">>,
): Promise<void> => {
  try {
    const driverRef = doc(db, COLLECTION_NAME, driverId);

    // Remove undefined values and prepare update data
    const updateData: any = {};
    Object.entries(updates).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        updateData[key] = value;
      }
    });

    await updateDoc(driverRef, updateData);
  } catch (error) {
    console.error("Error updating driver:", error);
    throw new Error("Failed to update driver");
  }
};

/**
 * Update driver password
 */
export const updateDriverPassword = async (
  driverId: string,
  newPassword: string,
): Promise<void> => {
  try {
    const driverRef = doc(db, COLLECTION_NAME, driverId);

    // In production, you should hash the password before storing
    await updateDoc(driverRef, {
      password: newPassword,
    });
  } catch (error) {
    console.error("Error updating driver password:", error);
    throw new Error("Failed to update driver password");
  }
};

/**
 * Delete a driver from Firestore
 */
export const deleteDriver = async (driverId: string): Promise<void> => {
  try {
    const driverRef = doc(db, COLLECTION_NAME, driverId);
    await deleteDoc(driverRef);
  } catch (error) {
    console.error("Error deleting driver:", error);
    throw new Error("Failed to delete driver");
  }
};

/**
 * Toggle driver status (active/inactive)
 */
export const toggleDriverStatus = async (
  driverId: string,
  currentStatus: "active" | "inactive",
): Promise<void> => {
  try {
    const driverRef = doc(db, COLLECTION_NAME, driverId);
    const newStatus = currentStatus === "active" ? "inactive" : "active";

    await updateDoc(driverRef, {
      status: newStatus,
    });
  } catch (error) {
    console.error("Error toggling driver status:", error);
    throw new Error("Failed to toggle driver status");
  }
};

/**
 * Check if username already exists
 */
export const checkUsernameExists = async (
  username: string,
  excludeId?: string,
): Promise<boolean> => {
  try {
    const querySnapshot = await getDocs(driversCollection);

    for (const doc of querySnapshot.docs) {
      const data = doc.data();
      if (data.username === username && doc.id !== excludeId) {
        return true;
      }
    }

    return false;
  } catch (error) {
    console.error("Error checking username:", error);
    return false;
  }
};
