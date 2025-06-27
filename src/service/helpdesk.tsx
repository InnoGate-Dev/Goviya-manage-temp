import { db } from "@/firebase";
import { collection, doc, getDocs, updateDoc } from "firebase/firestore";

export const GetAllhelpdeskmsg = async () => {
  const querySnapshot = await getDocs(collection(db, "contact_messages"));
  return querySnapshot.docs.map((doc) => ({
    id: doc.id, // include document ID
    ...doc.data(), // include all other document data
  }));
};

export const MarkMessageasRead = async (messageId: string) => {
  try {
    await updateDoc(doc(db, "contact_messages", messageId), {
      isRead: true,
    });
  } catch (error) {
    console.error("Error marking message as read:", error);
    throw new Error("Failed to mark message as read");
  }
};
