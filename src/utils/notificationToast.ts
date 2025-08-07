import { toast } from "sonner";
import {
  Bell,
  AlertTriangle,
  CheckCircle,
  Info,
  MessageSquare,
} from "lucide-react";

// Simple notification sound utility
const playNotificationSound = () => {
  try {
    // Create a simple beep sound using Web Audio API
    const audioContext = new (window.AudioContext ||
      (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800; // Frequency in Hz
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(
      0.01,
      audioContext.currentTime + 0.3,
    );

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
  } catch (error) {
    console.log("Could not play notification sound:", error);
  }
};

export interface NotificationData {
  title: string;
  message: string;
  type?: "harvest" | "system" | "success" | "warning" | "info";
  actionUrl?: string;
  actionLabel?: string;
  duration?: number;
  data?: Record<string, any>;
}

export const showNotificationToast = (notification: NotificationData) => {
  // Play notification sound
  playNotificationSound();
  const {
    title,
    message,
    type = "info",
    actionUrl,
    actionLabel = "View",
    duration = 6000,
  } = notification;

  // Get appropriate icon and styling based on notification type
  const getNotificationConfig = (notificationType: string) => {
    switch (notificationType) {
      case "harvest":
        return {
          icon: "🌾",
          className: "bg-green-50 border-green-200",
        };
      case "success":
        return {
          icon: "✅",
          className: "bg-green-50 border-green-200",
        };
      case "warning":
        return {
          icon: "⚠️",
          className: "bg-yellow-50 border-yellow-200",
        };
      case "system":
        return {
          icon: "🔧",
          className: "bg-blue-50 border-blue-200",
        };
      default:
        return {
          icon: "📬",
          className: "bg-gray-50 border-gray-200",
        };
    }
  };

  const config = getNotificationConfig(type);

  // Show the toast with appropriate styling
  toast(title, {
    description: message,
    duration,
    icon: config.icon,
    className: config.className,
    action: actionUrl
      ? {
          label: actionLabel,
          onClick: () => {
            if (actionUrl.startsWith("http")) {
              window.open(actionUrl, "_blank");
            } else {
              window.location.href = actionUrl;
            }
          },
        }
      : undefined,
  });
};

export const showHarvestNotificationToast = (data: {
  title: string;
  message: string;
  farmerName?: string;
  location?: string;
}) => {
  const enhancedMessage = `${data.message}${
    data.farmerName ? `\nFarmer: ${data.farmerName}` : ""
  }${data.location ? `\nLocation: ${data.location}` : ""}`;

  showNotificationToast({
    title: `🌾 ${data.title}`,
    message: enhancedMessage,
    type: "harvest",
    actionUrl: "/harvest-requests",
    actionLabel: "View Harvest",
    duration: 8000,
  });
};

export const showSystemNotificationToast = (title: string, message: string) => {
  showNotificationToast({
    title: `🔧 ${title}`,
    message,
    type: "system",
    actionUrl: "/dashboard",
    actionLabel: "Go to Dashboard",
  });
};

export const showSuccessToast = (title: string, message: string) => {
  showNotificationToast({
    title: `✅ ${title}`,
    message,
    type: "success",
    duration: 4000,
  });
};

export const showWarningToast = (title: string, message: string) => {
  showNotificationToast({
    title: `⚠️ ${title}`,
    message,
    type: "warning",
    duration: 7000,
  });
};

// Enhanced notification handler for FCM messages
export const handleFCMNotification = (payload: any) => {
  const title = payload.notification?.title || "New Notification";
  const body = payload.notification?.body || "You have a new message";
  const notificationType = payload.data?.type || "info";

  console.log("🔔 Handling FCM notification:", {
    title,
    body,
    notificationType,
  });

  // Play notification sound for important notifications
  if (
    notificationType === "harvest_notification" ||
    notificationType === "urgent"
  ) {
    playNotificationSound();
  }

  // Show appropriate toast based on notification type
  switch (notificationType) {
    case "harvest_notification":
      showHarvestNotificationToast({
        title,
        message: body,
        farmerName: payload.data?.farmerName,
        location: payload.data?.location,
      });
      break;

    case "system":
      showSystemNotificationToast(title, body);
      break;

    case "success":
      showSuccessToast(title, body);
      break;

    case "warning":
      showWarningToast(title, body);
      break;

    default:
      showNotificationToast({
        title,
        message: body,
        type: "info",
        actionUrl: "/dashboard",
        actionLabel: "View",
      });
      break;
  }

  // Also show browser notification if permission is granted
  if (Notification.permission === "granted") {
    try {
      new Notification(title, {
        body,
        icon: "/favicon.ico",
        badge: "/favicon.ico",
        tag: "goviya-notification",
        requireInteraction: notificationType === "harvest_notification",
        data: payload.data,
      });
    } catch (error) {
      console.error("Error showing browser notification:", error);
    }
  }
};

// Export the sound function for external use
export { playNotificationSound };
