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

const queryClient = new QueryClient();

const AppLayout = ({ children }: { children: React.ReactNode }) => (
  <SidebarProvider>
    <div className="min-h-screen flex w-full p-6">
      <AppSidebar />
      <main className="flex-1 flex flex-col">
        <header className="border-b px-6 py-3 bg-background">
          <SidebarTrigger />
        </header>
        <div className="flex-1 p-6">{children}</div>
      </main>
    </div>
  </SidebarProvider>
);

const App = () => (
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
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <Dashboard />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/users"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <UserManagement />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/help"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <Helpdesk />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/pending-pickups"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <PendingPickUps />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/harvest-system"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <AddHarvestToSystem />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/evaluation"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <Evaluation />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/messages"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <Messages />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/advertisements"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <Advertisements />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/stock"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ProductStockManager />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/driver-manage"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <DriverManagement />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/advertisements"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <Advertisements />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/products"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ProductManagement />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/driver-allocation"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <DriverAllocationHarvestRequests />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/farmers"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <FarmerDetails />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/payment"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <PendingPayments />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/farmer-bank-details"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <FarmerBankDetails />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/harvest-requests"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <HarvestRequests />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
