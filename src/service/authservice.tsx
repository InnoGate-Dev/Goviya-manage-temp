// src/services/authService.ts
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { auth } from "../firebase";

import { createUser, getUserByAuthUid } from "./userservice";
import { get } from "react-hook-form";

export const signup = async (
  email: string,
  password: string,
  role: string,
  userCategory: string,
) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password,
    );

    // Use reusable user creation function
    await createUser(userCredential.user.uid, email, role, userCategory);

    return userCredential.user;
  } catch (error) {
    console.error("Error during signup:", error);
    throw error;
  }
};

export const login = async (email: string, password: string) => {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password,
    );
    const user = userCredential.user;
    console.log(user);
    sessionStorage.setItem("admin-user-id", user.uid);
    const userData = await getUserByAuthUid(user.uid);

    // Store user data in sessionStorage
    if (userData) {
      sessionStorage.setItem("user", JSON.stringify(userData));
    }
    const role = getUserRole(userData);
    sessionStorage.setItem("user-role", role);
    return user;
  } catch (error) {
    console.error("Error during login:", error);
    throw error;
  }
};

export const getUserRole = (userData: any): string => {
  if (!userData || !userData.role) {
    throw new Error("User data or role is missing");
  }

  // Remove extra quotes if they exist (like ""admin"" -> "admin" -> admin)
  let role = userData.role;
  if (role.startsWith('"') && role.endsWith('"')) {
    role = role.slice(1, -1);
  }

  return role;
};
