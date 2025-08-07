// src/services/userService.ts
import { db } from "../firebase";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  setDoc,
  query,
  where,
  getDoc,
} from "firebase/firestore";

interface User {
  email: string;
  name: string;
  role: string;
  user_id: string;
  usercategory: string;
  createdby: string;
  createdAt?: Date;
}

const generateUserId = (): string => {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID().replace(/-/g, "");
  }

  return (
    Math.random().toString(36).substring(2, 15) +
    Math.random().toString(36).substring(2, 15) +
    Date.now().toString(36)
  );
};

export const getAllUsers = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "admin_users"));
    return querySnapshot.docs.map((doc) => {
      const data = doc.data();
      const cleanedData = Object.fromEntries(
        Object.entries(data).filter(([, v]) => v !== ""),
      );
      return { id: doc.id, ...cleanedData };
    });
  } catch (error) {
    // console.error("Error getting all users:", error);
    throw new Error("Failed to get all users");
  }
};

export const createUser = async (
  uid: string,
  email: string,
  role: string,
  userCategory: string,
) => {
  try {
    // Generate a unique user_id automatically
    const user_id = generateUserId();

    const userData: User = {
      email,
      name: role,
      role,
      user_id,
      usercategory: userCategory,
      createdby: sessionStorage.getItem("admin-user-id"),
      createdAt: new Date(),
    };

    await setDoc(doc(db, "admin_users", uid), userData);
    return { id: uid, ...userData };
  } catch (error) {
    console.error("Error creating user:", error);
    throw new Error("Failed to create user");
  }
};

export const getUserByAuthUid = async (uid: string) => {
  try {
    // Validate the UID
    if (!uid || typeof uid !== "string" || uid.length < 20) {
      throw new Error("Invalid user ID provided");
    }

    // console.log("Fetching user document with ID:", uid);

    // Reference the document directly using the document ID
    const userRef = doc(db, "admin_users", uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      throw new Error(`No admin user found with document ID: ${uid}`);
    }

    const userData = userSnap.data() as User;

    return {
      id: userSnap.id,
      email: userData.email,
      name: userData.name,
      role: userData.role,
      user_id: userData.user_id,
      usercategory: userData.usercategory,
    };
  } catch (error) {
    console.error("Error fetching admin user:", error);
    if (error instanceof Error) {
      throw new Error(`Failed to get admin user: ${error.message}`);
    }
    throw new Error("Failed to get admin user due to an unknown error");
  }
};

export const updateUser = async (id: string, userData: Partial<User>) => {
  try {
    await updateDoc(doc(db, "admin_users", id), userData);
    return true;
  } catch (error) {
    //console.error("Error updating user:", error);
    throw new Error("Failed to update user");
  }
};

export const deleteUser = async (id: string) => {
  try {
    await deleteDoc(doc(db, "admin_users", id));
    return true;
  } catch (error) {
    //console.error("Error deleting user:", error);
    throw new Error("Failed to delete user");
  }
};

export const GetTotalUsers = async () => {
  const querySnapshot = await getDocs(collection(db, "admin_users"));
  return querySnapshot.docs.length;
};
