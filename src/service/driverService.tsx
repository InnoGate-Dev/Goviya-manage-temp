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
  getDoc,
} from "firebase/firestore";
import bcrypt from "bcryptjs"; // You'll need to install: npm install bcryptjs @types/bcryptjs
import {
  createUserWithEmailAndPassword,
  deleteUser,
  getAuth,
} from "firebase/auth";

// Driver type definition
export interface DriverType {
  id?: string;
  name: string;
  email: string;
  phone: string;
  plate_no: string;
  password?: string; // Optional for fetch operations (never returned)
  added_by?: string;
  added_at?: Date | Timestamp;
  status?: "active" | "inactive";
}

// Login credentials interface
export interface DriverLoginCredentials {
  email: string;
  password: string;
}

// Login response interface
export interface DriverLoginResponse {
  success: boolean;
  driver?: Omit<DriverType, "password">;
  message?: string;
}

// Collection reference
const COLLECTION_NAME = "driver_data";
const driversCollection = collection(db, COLLECTION_NAME);

/**
 * Hash password using bcrypt
 */
const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
};

/**
 * Verify password using bcrypt
 */
const verifyPassword = async (
  password: string,
  hashedPassword: string,
): Promise<boolean> => {
  return await bcrypt.compare(password, hashedPassword);
};

/**
 * Fetch all drivers from Firestore (excluding passwords)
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
        email: data.email,
        phone: data.phone,
        plate_no: data.plate_no,
        added_by: data.added_by,
        added_at: data.added_at?.toDate() || null,
        status: data.status || "active",
        // Password is never returned for security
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
  driverData: Omit<DriverData, "id" | "added_at">,
): Promise<string> => {
  const auth = getAuth();
  let createdUser = null;
  let createdDocId = null;

  try {
    // Check if email already exists in Firestore
    const existingEmail = await getDocs(
      query(driversCollection, where("email", "==", driverData.email)),
    );
    if (!existingEmail.empty) {
      throw new Error("Email already exists");
    }

    // Check if plate number already exists
    const existingDriver = await getDocs(
      query(driversCollection, where("plate_no", "==", driverData.plate_no)),
    );
    if (!existingDriver.empty) {
      throw new Error("Plate number already exists");
    }

    // Create user in Firebase Authentication
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      driverData.email,
      driverData.password || "",
    );
    createdUser = userCredential.user;

    // Hash the password before storing (optional since Firebase Auth handles this)
    const hashedPassword = await hashPassword(driverData.password || "");

    // Create document data with Firebase Auth UID
    const docData = {
      uid: createdUser.uid, // Add Firebase Auth UID
      name: driverData.name,
      email: driverData.email,
      phone: driverData.phone,
      plate_no: driverData.plate_no,
      password: hashedPassword, // Consider removing this if using Firebase Auth
      added_by: driverData.added_by,
      added_at: Timestamp.now(),
      status: driverData.status || "active",
    };

    // Create document in Firestore
    const docRef = await addDoc(driversCollection, docData);
    createdDocId = docRef.id;

    return docRef.id;
  } catch (error) {
    console.error("Error creating driver:", error);

    // Cleanup: If user was created in Auth but Firestore failed, delete the Auth user
    if (createdUser && !createdDocId) {
      try {
        await deleteUser(createdUser);
        console.log("Cleaned up Auth user after Firestore error");
      } catch (cleanupError) {
        console.error("Error cleaning up Auth user:", cleanupError);
      }
    }

    // Cleanup: If Firestore doc was created but something else failed, delete the doc
    if (createdDocId && error) {
      try {
        await deleteDoc(doc(driversCollection, createdDocId));
        console.log("Cleaned up Firestore document after error");
      } catch (cleanupError) {
        console.error("Error cleaning up Firestore document:", cleanupError);
      }
    }

    throw error; // Re-throw the error for handling by calling function
  }
};

/**
 * Update an existing driver in Firestore
 */
export const updateDriver = async (
  driverId: string,
  updates: Partial<
    Omit<DriverType, "id" | "added_at" | "added_by" | "password">
  >,
): Promise<void> => {
  try {
    const driverRef = doc(db, COLLECTION_NAME, driverId);

    // Check if email is being updated and if it already exists
    if (updates.email) {
      const existingEmail = await getDocs(
        query(driversCollection, where("email", "==", updates.email)),
      );

      // Check if the email exists and belongs to a different driver
      if (!existingEmail.empty && existingEmail.docs[0].id !== driverId) {
        throw new Error("Email already exists");
      }
    }

    // Check if plate number is being updated and if it already exists
    if (updates.plate_no) {
      const existingPlate = await getDocs(
        query(driversCollection, where("plate_no", "==", updates.plate_no)),
      );

      // Check if the plate number exists and belongs to a different driver
      if (!existingPlate.empty && existingPlate.docs[0].id !== driverId) {
        throw new Error("Plate number already exists");
      }
    }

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
    throw error;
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

    // Hash the new password before storing
    const hashedPassword = await hashPassword(newPassword);

    await updateDoc(driverRef, {
      password: hashedPassword,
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
 * Get driver by ID (excluding password)
 */
export const getDriverById = async (
  driverId: string,
): Promise<DriverType | null> => {
  try {
    const driverRef = doc(db, COLLECTION_NAME, driverId);
    const driverDoc = await getDoc(driverRef);

    if (!driverDoc.exists()) {
      return null;
    }

    const data = driverDoc.data();
    return {
      id: driverDoc.id,
      name: data.name,
      email: data.email,
      phone: data.phone,
      plate_no: data.plate_no,
      added_by: data.added_by,
      added_at: data.added_at?.toDate() || null,
      status: data.status || "active",
      // Password is never returned for security
    };
  } catch (error) {
    console.error("Error fetching driver by ID:", error);
    throw new Error("Failed to fetch driver");
  }
};

/**
 * Verify driver exists by email
 */
export const verifyDriverEmail = async (email: string): Promise<boolean> => {
  try {
    const q = query(driversCollection, where("email", "==", email));
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
  } catch (error) {
    console.error("Error verifying driver email:", error);
    return false;
  }
};
