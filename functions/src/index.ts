import * as admin from "firebase-admin";
import * as functions from "firebase-functions";
import { onDocumentCreated } from "firebase-functions/firestore";

admin.initializeApp();
const db = admin.firestore();

export const notifyAllAdminsOnHarvest = onDocumentCreated(
  "harvest_notification/{docId}",
  async (event) => {
    functions.logger.info("🚀 Harvest notification trigger started", {
      docId: event.params.docId,
    });

    const harvestData = event.data?.data();

    if (!harvestData) {
      functions.logger.error("❌ No harvest data found in document");
      return null;
    }

    const title = harvestData?.title || "New Harvest Alert!";
    const body = harvestData?.message || "A new harvest has been added.";

    functions.logger.info("📄 Processing notification", { title, body });

    try {
      const adminSnapshot = await db.collection("admin_users").get();
      const tokens: string[] = [];

      adminSnapshot.forEach((doc) => {
        const data = doc.data();
        functions.logger.info(`👤 Checking admin user: ${doc.id}`, {
          hasFcmToken: !!data.fcm_token,
        });
        if (data.fcm_token) {
          tokens.push(data.fcm_token);
        }
      });

      if (tokens.length === 0) {
        functions.logger.warn(
          "⚠️ No FCM tokens found in admin_users collection",
        );
        return null;
      }

      functions.logger.info(`📱 Found ${tokens.length} FCM tokens to notify`);

      const message: admin.messaging.MulticastMessage = {
        notification: { title, body },
        tokens,
        data: {
          click_action: "FLUTTER_NOTIFICATION_CLICK",
          type: "harvest_notification",
        },
      };

      const response = await admin.messaging().sendEachForMulticast(message);
      functions.logger.info(
        `✅ Notifications sent: ${response.successCount} / ${tokens.length}`,
      );

      // Log failed tokens
      if (response.failureCount > 0) {
        response.responses.forEach((resp, idx) => {
          if (!resp.success) {
            functions.logger.error(`❌ Failed to send to token ${idx}:`, {
              error: resp.error?.message,
            });
          }
        });
      }

      // Save to admin_notification
      await db.collection("admin_notification").add({
        title,
        body,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        isRead: false,
        type: "harvest_notification",
      });

      functions.logger.info(
        "📝 Notification saved to admin_notification collection",
      );

      return null;
    } catch (error) {
      functions.logger.error("❌ Error sending harvest notifications:", error);
      return null;
    }
  },
);
