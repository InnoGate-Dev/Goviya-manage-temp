import React, {
  useState,
  useEffect,
  createContext,
  useContext,
  useCallback,
} from "react";
import {
  X,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  Info,
  Bell,
} from "lucide-react";

// Types
interface Notification {
  id: string;
  title: string;
  message: string;
  type: "success" | "error" | "warning" | "info";
  duration?: number;
  persistent?: boolean;
  timestamp: Date;
  read?: boolean;
  actions?: NotificationAction[];
}

interface NotificationAction {
  label: string;
  onClick: () => void;
  variant?: "primary" | "secondary";
}

interface NotificationContextType {
  notifications: Notification[];
  addNotification: (
    notification: Omit<Notification, "id" | "timestamp">,
  ) => void;
  removeNotification: (id: string) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearAll: () => void;
  unreadCount: number;
}

// Context
const NotificationContext = createContext<NotificationContextType | undefined>(
  undefined,
);

// Hook
export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      "useNotifications must be used within a NotificationProvider",
    );
  }
  return context;
};

// Provider
export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const addNotification = useCallback(
    (notificationData: Omit<Notification, "id" | "timestamp">) => {
      const notification: Notification = {
        ...notificationData,
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date(),
        read: false,
      };

      setNotifications((prev) => [notification, ...prev]);

      // Auto remove after duration (default 5 seconds)
      if (!notification.persistent) {
        const duration = notification.duration || 5000;
        setTimeout(() => {
          removeNotification(notification.id);
        }, duration);
      }
    },
    [],
  );

  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((notif) => notif.id !== id));
  }, []);

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((notif) => (notif.id === id ? { ...notif, read: true } : notif)),
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((notif) => ({ ...notif, read: true })));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const unreadCount = notifications.filter((notif) => !notif.read).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        addNotification,
        removeNotification,
        markAsRead,
        markAllAsRead,
        clearAll,
        unreadCount,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

// Individual Notification Component
const NotificationItem: React.FC<{
  notification: Notification;
  onClose: () => void;
  onMarkAsRead: () => void;
}> = ({ notification, onClose, onMarkAsRead }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setTimeout(() => setIsVisible(true), 50);
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onClose, 200);
  };

  const getIcon = () => {
    switch (notification.type) {
      case "success":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "error":
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      case "warning":
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      case "info":
        return <Info className="w-5 h-5 text-blue-500" />;
    }
  };

  const getBorderColor = () => {
    switch (notification.type) {
      case "success":
        return "border-l-green-500";
      case "error":
        return "border-l-red-500";
      case "warning":
        return "border-l-yellow-500";
      case "info":
        return "border-l-blue-500";
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);

    if (minutes < 1) return "just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div
      className={`transform transition-all duration-200 ${
        isVisible ? "translate-x-0 opacity-100" : "translate-x-full opacity-0"
      }`}
    >
      <div
        className={`bg-white border-l-4 ${getBorderColor()} shadow-lg rounded-r-lg p-4 mb-3 relative ${
          !notification.read ? "ring-2 ring-blue-100" : ""
        }`}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3 flex-1">
            {getIcon()}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-gray-900 truncate">
                  {notification.title}
                </h4>
                {!notification.read && (
                  <div className="w-2 h-2 bg-blue-500 rounded-full ml-2"></div>
                )}
              </div>
              <p className="text-sm text-gray-600 mt-1">
                {notification.message}
              </p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-gray-400">
                  {formatTime(notification.timestamp)}
                </span>
                {!notification.read && (
                  <button
                    onClick={onMarkAsRead}
                    className="text-xs text-blue-600 hover:text-blue-800"
                  >
                    Mark as read
                  </button>
                )}
              </div>
              {notification.actions && (
                <div className="flex space-x-2 mt-3">
                  {notification.actions.map((action, index) => (
                    <button
                      key={index}
                      onClick={action.onClick}
                      className={`px-3 py-1 text-xs rounded ${
                        action.variant === "primary"
                          ? "bg-blue-600 text-white hover:bg-blue-700"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          <button
            onClick={handleClose}
            className="ml-3 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

// Toast Container
const ToastContainer: React.FC = () => {
  const { notifications, removeNotification, markAsRead } = useNotifications();
  const activeNotifications = notifications.slice(0, 5); // Show max 5 toasts

  return (
    <div className="fixed top-4 right-4 z-50 w-96 max-w-sm">
      {activeNotifications.map((notification) => (
        <NotificationItem
          key={notification.id}
          notification={notification}
          onClose={() => removeNotification(notification.id)}
          onMarkAsRead={() => markAsRead(notification.id)}
        />
      ))}
    </div>
  );
};

// Notification Center Panel
const NotificationPanel: React.FC<{
  isOpen: boolean;
  onClose: () => void;
}> = ({ isOpen, onClose }) => {
  const {
    notifications,
    removeNotification,
    markAsRead,
    markAllAsRead,
    clearAll,
  } = useNotifications();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-black bg-opacity-25"
        onClick={onClose}
      ></div>
      <div className="absolute top-0 right-0 h-full w-96 bg-white shadow-xl">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold text-gray-900">Notifications</h2>
          <div className="flex items-center space-x-2">
            {notifications.length > 0 && (
              <>
                <button
                  onClick={markAllAsRead}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Mark all read
                </button>
                <button
                  onClick={clearAll}
                  className="text-sm text-red-600 hover:text-red-800"
                >
                  Clear all
                </button>
              </>
            )}
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="h-full overflow-y-auto pb-20">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-gray-500">
              <Bell className="w-12 h-12 mb-4 opacity-50" />
              <p>No notifications</p>
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {notifications.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onClose={() => removeNotification(notification.id)}
                  onMarkAsRead={() => markAsRead(notification.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Notification Bell Button
const NotificationBell: React.FC<{ onClick: () => void }> = ({ onClick }) => {
  const { unreadCount } = useNotifications();

  return (
    <button
      onClick={onClick}
      className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors"
    >
      <Bell className="w-6 h-6" />
      {unreadCount > 0 && (
        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
          {unreadCount > 9 ? "9+" : unreadCount}
        </span>
      )}
    </button>
  );
};

// Demo Component
const NotificationDemo: React.FC = () => {
  const { addNotification } = useNotifications();
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  const showSuccessNotification = () => {
    addNotification({
      title: "Success!",
      message: "Your changes have been saved successfully.",
      type: "success",
      actions: [
        {
          label: "View Details",
          onClick: () => console.log("View details clicked"),
          variant: "primary",
        },
      ],
    });
  };

  const showErrorNotification = () => {
    addNotification({
      title: "Error occurred",
      message: "There was an error processing your request. Please try again.",
      type: "error",
      persistent: true,
      actions: [
        {
          label: "Retry",
          onClick: () => console.log("Retry clicked"),
          variant: "primary",
        },
        {
          label: "Contact Support",
          onClick: () => console.log("Contact support clicked"),
          variant: "secondary",
        },
      ],
    });
  };

  const showWarningNotification = () => {
    addNotification({
      title: "Warning",
      message: "Your session will expire in 5 minutes.",
      type: "warning",
      duration: 8000,
    });
  };

  const showInfoNotification = () => {
    addNotification({
      title: "New update available",
      message:
        "Version 2.1.0 is now available with new features and improvements.",
      type: "info",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Notification Center Demo
          </h1>
          <NotificationBell onClick={() => setIsPanelOpen(true)} />
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Test Notifications</h2>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={showSuccessNotification}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors"
            >
              Show Success
            </button>
            <button
              onClick={showErrorNotification}
              className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors"
            >
              Show Error
            </button>
            <button
              onClick={showWarningNotification}
              className="bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700 transition-colors"
            >
              Show Warning
            </button>
            <button
              onClick={showInfoNotification}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
            >
              Show Info
            </button>
          </div>
        </div>

        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Features</h2>
          <ul className="space-y-2 text-gray-700">
            <li>
              • Multiple notification types (success, error, warning, info)
            </li>
            <li>• Auto-dismiss with customizable duration</li>
            <li>• Persistent notifications that require manual dismissal</li>
            <li>• Read/unread states with visual indicators</li>
            <li>• Action buttons for interactive notifications</li>
            <li>• Notification panel for viewing all notifications</li>
            <li>• Toast notifications for immediate feedback</li>
            <li>• Unread count badge on notification bell</li>
            <li>• Smooth animations and transitions</li>
            <li>• Fully typed with TypeScript</li>
          </ul>
        </div>
      </div>

      <ToastContainer />
      <NotificationPanel
        isOpen={isPanelOpen}
        onClose={() => setIsPanelOpen(false)}
      />
    </div>
  );
};

// const App: React.FC = () => {
//   return (
//     <NotificationProvider>
//       <NotificationDemo />
//     </NotificationProvider>
//   );
// };

// export default App;
