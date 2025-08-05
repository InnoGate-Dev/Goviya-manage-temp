import React, { useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AppSidebar } from "@/components/AppSidebar";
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
import { Bell } from "lucide-react";

const queryClient = new QueryClient();

const AppLayout = ({
  children,
  showNotifications,
  setShowNotifications,
}: {
  children: React.ReactNode;
  showNotifications: boolean;
  setShowNotifications: React.Dispatch<React.SetStateAction<boolean>>;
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
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full" />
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

  const withLayout = (Component: React.ReactNode) => (
    <ProtectedRoute>
      <AppLayout
        showNotifications={showNotifications}
        setShowNotifications={setShowNotifications}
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
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
