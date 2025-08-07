import React, { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AppSidebar } from "@/components/AppSidebar";
import { db } from "@/firebase";
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
} from "firebase/firestore";
import {
  showHarvestNotificationToast,
  showSystemNotificationToast,
} from "./utils/notificationToast";
import Dashboard from "./pages/system/Dashboard";
import UserManagement from "./pages/system/UserManagement";
import Messages from "./pages/system/Messages";
import Advertisements from "./pages/system/Advertisements";
import HarvestRequests from "./pages/system/HarvestRequests";
import Login from "./pages/system/Login";
import NotFound from "./pages/system/NotFound";
import DriverManagement from "./pages/system/Driver";
import ProductManagement from "./pages/system/productDetail";
import FarmerDetails from "./pages/system/Farmerdetail";
import { DriverAllocationHarvestRequests } from "./pages/system/DriverAllocation";
import Helpdesk from "./pages/system/Helpdesk";
import FarmerBankDetails from "./pages/system/farmerBankdetail";
import ProductStockManager from "./pages/system/stocks";
import { PendingPickUps } from "./pages/system/ToPickUp";
import PendingPayments from "./pages/system/payment";
import { AddHarvestToSystem } from "./pages/system/AddHarvestToSystem";
import { Evaluation } from "./pages/system/Evaluation";
import SignUpPage from "./pages/system/SignUp";
import Index from "./pages/web/Index";
import { useNotification } from "./hooks/useNotification";
import NotificationModal from "./components/notificationpopup";
import ToastTest from "./components/ToastTest";
import { Bell } from "lucide-react";

const queryClient = new QueryClient();

const AppLayout = ({
  children,
  showNotifications,
  setShowNotifications,
  unreadCount,
}: {
  children: React.ReactNode;
  showNotifications: boolean;
  setShowNotifications: React.Dispatch<React.SetStateAction<boolean>>;
  unreadCount: number;
}) => (
  <SidebarProvider>
    <div className="min-h-screen flex w-full p-6">
      <AppSidebar />
      <main className="flex-1 flex flex-col">
        <header className="border-b px-6 py-3 bg-background flex justify-between items-center">
          <SidebarTrigger />
          <button
            onClick={() => setShowNotifications(true)}
            className="relative text-gray-600 hover:text-black"
          >
            <Bell className="w-6 h-6" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center px-1 animate-pulse">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>
        </header>
        <div className="flex-1 p-6">{children}</div>
      </main>

      {/* Popup Modal */}
      <NotificationModal
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
      />
    </div>
  </SidebarProvider>
);

const App = () => {
  useNotification();

  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Listen for unread notifications
  useEffect(() => {
    const unsubscribe = onSnapshot(
      query(
        collection(db, "admin_notification"),
        where("isRead", "==", false),
        orderBy("timestamp", "desc"),
      ),
      (snapshot) => {
        const newUnreadCount = snapshot.docs.length;

        // Show toast for new notifications (only when count increases)
        if (newUnreadCount > unreadCount && unreadCount > 0) {
          const newNotifications = snapshot.docs.slice(
            0,
            newUnreadCount - unreadCount,
          );
          newNotifications.forEach((doc) => {
            const data = doc.data();
            const title = data.title || "New Notification";
            const body = data.body || "You have a new notification";
            const notificationType = data.type || "system";

            // Show appropriate toast based on notification type
            if (notificationType === "harvest_notification") {
              showHarvestNotificationToast({
                title: title.replace("🌾 ", ""),
                message: body,
                farmerName: data.farmerName,
                location: data.location,
              });
            } else {
              showSystemNotificationToast(title, body);
            }
          });
        }

        setUnreadCount(newUnreadCount);
      },
    );

    return () => unsubscribe();
  }, [unreadCount]);

  const withLayout = (Component: React.ReactNode) => (
    <ProtectedRoute>
      <AppLayout
        showNotifications={showNotifications}
        setShowNotifications={setShowNotifications}
        unreadCount={unreadCount}
      >
        {Component}
      </AppLayout>
    </ProtectedRoute>
  );

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/signup" element={<SignUpPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/dashboard" element={withLayout(<Dashboard />)} />
              <Route path="/users" element={withLayout(<UserManagement />)} />
              <Route path="/help" element={withLayout(<Helpdesk />)} />
              <Route
                path="/pending-pickups"
                element={withLayout(<PendingPickUps />)}
              />
              <Route
                path="/harvest-system"
                element={withLayout(<AddHarvestToSystem />)}
              />
              <Route path="/evaluation" element={withLayout(<Evaluation />)} />
              <Route path="/messages" element={withLayout(<Messages />)} />
              <Route
                path="/advertisements"
                element={withLayout(<Advertisements />)}
              />
              <Route
                path="/stock"
                element={withLayout(<ProductStockManager />)}
              />
              <Route
                path="/driver-manage"
                element={withLayout(<DriverManagement />)}
              />
              <Route
                path="/products"
                element={withLayout(<ProductManagement />)}
              />
              <Route
                path="/driver-allocation"
                element={withLayout(<DriverAllocationHarvestRequests />)}
              />
              <Route path="/farmers" element={withLayout(<FarmerDetails />)} />
              <Route
                path="/payment"
                element={withLayout(<PendingPayments />)}
              />
              <Route
                path="/farmer-bank-details"
                element={withLayout(<FarmerBankDetails />)}
              />
              <Route
                path="/harvest-requests"
                element={withLayout(<HarvestRequests />)}
              />
              <Route path="/toast-test" element={withLayout(<ToastTest />)} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
