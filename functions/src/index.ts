import * as admin from "firebase-admin";
import { onDocumentCreated } from "firebase-functions/firestore";

admin.initializeApp();
const db = admin.firestore();

export const notifyAllAdminsOnHarvest = onDocumentCreated(
  "harvest_notification/{docId}",
  async (event) => {
    const harvestData = event.data?.data();

    const title = harvestData?.title || "New Harvest Alert!";
    const body = harvestData?.message || "A new harvest has been added.";

    try {
      const adminSnapshot = await db.collection("admin_users").get();
      const tokens: string[] = [];

      adminSnapshot.forEach((doc) => {
        const data = doc.data();
        if (data.fcm_token) {
          tokens.push(data.fcm_token);
        }
      });

      if (tokens.length === 0) {
        console.log("No FCM tokens found.");
        return null;
      }

      const message: admin.messaging.MulticastMessage = {
        notification: { title, body },
        tokens,
        data: {
          click_action: "FLUTTER_NOTIFICATION_CLICK",
        },
      };

      const response = await admin.messaging().sendEachForMulticast(message);
      console.log(
        `✅ Notifications sent: ${response.successCount} / ${tokens.length}`,
      );

      // Save to admin_notification
      await db.collection("admin_notification").add({
        title,
        body,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        isRead: false,
      });

      return null;
    } catch (error) {
      console.error("❌ Error sending harvest notifications:", error);
      return null;
    }
  },
);
