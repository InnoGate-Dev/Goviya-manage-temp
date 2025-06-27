import { db } from "../firebase";
import { collection, doc, getDocs, updateDoc } from "firebase/firestore";

export const getAllAdmessages = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "explore_ad_messages"));
    return querySnapshot.docs.map((doc) => {
      const data = doc.data();
      const cleanedData = Object.fromEntries(
        Object.entries(data).filter(([, v]) => v !== ""),
      );
      return { id: doc.id, ...cleanedData };
    });
  } catch (error) {
    console.error("Error getting all Ad messages:", error);
    throw new Error("Failed to get all Ad messages");
  }
};

export const MarkMessageasRead = async (messageId: string) => {
  try {
    await updateDoc(doc(db, "explore_ad_messages", messageId), {
      isRead: true,
    });
  } catch (error) {
    console.error("Error marking message as read:", error);
    throw new Error("Failed to mark message as read");
  }
};
