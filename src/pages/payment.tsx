import React, { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Wheat,
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
  Weight,
  Hash,
  MapPin,
  User,
  Phone,
  Mail,
  Coins,
  Search,
  MoreHorizontal,
  Truck,
  CreditCard,
  DollarSign,
  Receipt,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { GetAllPendingPayments } from "@/service/ToPayService";

// Import the Firebase service functio

// Enhanced interfaces based on the actual data structure
interface Product {
  amount: number;
  productName: string;
  price?: number;
  productTotal?: number;
  productDetails?: any;
}

interface PickupLocation {
  type: string;
  isDefault: boolean;
  default_pickup_address?: string;
  latitude?: number;
  longitude?: number;
  accuracy?: number;
}

interface FarmerDetails {
  id: string;
  name: string;
  email: string;
  contact_number: string;
  address: string;
  district: string;
  province: string;
  nic: string;
  location: {
    latitude: number;
    longitude: number;
  };
}

interface Driver {
  id: string;
  name: string;
  email: string;
  phone: string;
  plate_no: string;
  status: string;
  added_at: any;
  added_by: string;
}

interface NotificationData {
  id: string;
  farmer_id: string;
  farmerDetails: FarmerDetails;
  created_at: any;
  isActive: boolean;
  isComplete: boolean;
  notes: string;
  pickup_location: PickupLocation;
  price: number;
  totalPrice?: number;
  products: Product[];
  referenceNumber: string;
  status: string;
  approvedAt?: any;
}

interface PendingPaymentItem {
  id: string;
  status: string;
  driverId: string;
  notificationId: string;
  driver: Driver;
  notification: NotificationData;
}

export default function PendingPayments() {
  const [pendingPayments, setPendingPayments] = useState<PendingPaymentItem[]>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRequest, setSelectedRequest] =
    useState<PendingPaymentItem | null>(null);
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState<string>("");
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  // Payment action items
  const actionItems = [
    {
      value: "process_payment",
      label: "Process Payment",
      icon: DollarSign,
    },
    {
      value: "mark_paid",
      label: "Mark as Paid",
      icon: CheckCircle,
    },
    {
      value: "generate_receipt",
      label: "Generate Receipt",
      icon: Receipt,
    },
    {
      value: "contact_farmer",
      label: "Contact Farmer",
      icon: Phone,
    },
  ];

  const filteredActions = actionItems.filter((item) =>
    item.label.toLowerCase().includes(searchValue.toLowerCase()),
  );

  const fetchPendingPayments = async () => {
    try {
      setError(null);
      const data = await GetAllPendingPayments();
      setPendingPayments(data || []);
    } catch (error) {
      console.error("Error fetching pending payments:", error);
      setError("Failed to load pending payments. Please try again.");
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await fetchPendingPayments();
      setLoading(false);
    };

    loadData();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchPendingPayments();
    setRefreshing(false);
  };

  const openActionModal = (request: PendingPaymentItem) => {
    setSelectedRequest(request);
    setIsActionModalOpen(true);
    setSearchValue("");
  };

  const handleActionSelect = (action: string, request: PendingPaymentItem) => {
    setSelectedAction(action);
    setSelectedRequest(request);
    setIsConfirmationOpen(true);
    setIsActionModalOpen(false);
  };

  const executeAction = async () => {
    if (!selectedRequest || !selectedAction) return;

    try {
      console.log(
        `Action "${selectedAction}" executed for payment request:`,
        selectedRequest.id,
      );

      // Here you would implement the actual payment processing logic
      // For now, we'll just log the action
      // await updateDriverAllocation(selectedRequest.id, "paid");

      // Refresh data after action
      await fetchPendingPayments();
    } catch (error) {
      console.error("Error executing payment action:", error);
      setError("Failed to execute payment action. Please try again.");
    } finally {
      setIsConfirmationOpen(false);
      setSelectedAction("");
      setSelectedRequest(null);
    }
  };

  const getStatusIcon = (status: string) => {
    const lowerStatus = status.toLowerCase();
    switch (lowerStatus) {
      case "picked":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case "paid":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "processing":
        return <Clock className="h-4 w-4 text-blue-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusVariant = (status: string) => {
    const lowerStatus = status.toLowerCase();
    switch (lowerStatus) {
      case "picked":
        return "secondary" as const;
      case "paid":
        return "default" as const;
      case "processing":
        return "default" as const;
      default:
        return "secondary" as const;
    }
  };

  const getTotalQuantity = () => {
    return pendingPayments.reduce((total, payment) => {
      return (
        total +
        payment.notification.products.reduce(
          (sum, product) => sum + product.amount,
          0,
        )
      );
    }, 0);
  };

  const getTotalValue = () => {
    return pendingPayments.reduce(
      (total, payment) =>
        total +
        (payment.notification.totalPrice || payment.notification.price || 0),
      0,
    );
  };

  const getPickupLocationDisplay = (pickupLocation: PickupLocation) => {
    if (pickupLocation.type === "address") {
      return pickupLocation.default_pickup_address || "Custom Address";
    } else if (pickupLocation.type === "coordinates") {
      return `Coordinates: ${pickupLocation.latitude?.toFixed(6)}, ${pickupLocation.longitude?.toFixed(6)}`;
    }
    return "Not specified";
  };

  const formatDate = (timestamp: any) => {
    if (timestamp && timestamp.toDate) {
      return timestamp.toDate().toLocaleDateString();
    }
    if (timestamp instanceof Date) {
      return timestamp.toLocaleDateString();
    }
    return "N/A";
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "LKR",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const getActionIcon = (action: string) => {
    const item = actionItems.find((item) => item.value === action);
    return item ? item.icon : Clock;
  };

  const getActionLabel = (action: string) => {
    const item = actionItems.find((item) => item.value === action);
    return item ? item.label : action;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading pending payments...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Pending Payments Management
          </h1>
          <p className="text-gray-600">
            Manage harvest requests that have been picked up and are pending
            payment to farmers.
          </p>
        </div>
        <Button
          onClick={handleRefresh}
          disabled={refreshing}
          variant="outline"
          className="flex items-center gap-2"
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-red-500" />
            <span className="text-red-800">{error}</span>
          </div>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-500">
              Total Pending Payments
            </h3>
            <DollarSign className="h-4 w-4 text-yellow-500" />
          </div>
          <div className="text-2xl font-bold mt-2">
            {pendingPayments.length}
          </div>
        </div>

        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-500">
              Total Quantity Picked
            </h3>
            <Weight className="h-4 w-4 text-green-500" />
          </div>
          <div className="text-2xl font-bold mt-2">
            {getTotalQuantity().toLocaleString()} kg
          </div>
        </div>

        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-500">
              Total Amount Due
            </h3>
            <Coins className="h-4 w-4 text-red-500" />
          </div>
          <div className="text-2xl font-bold mt-2 text-red-600">
            {formatCurrency(getTotalValue())}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold">Pending Payments</h2>
          <p className="text-gray-600 mt-1">
            Process payments for harvest requests that have been successfully
            picked up.
          </p>
        </div>
        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium">
                    Reference #
                  </th>
                  <th className="text-left py-3 px-4 font-medium">
                    Farmer Details
                  </th>
                  <th className="text-left py-3 px-4 font-medium">
                    Driver Details
                  </th>
                  <th className="text-left py-3 px-4 font-medium">Products</th>
                  <th className="text-left py-3 px-4 font-medium">
                    Pickup Location
                  </th>
                  <th className="text-left py-3 px-4 font-medium">
                    Amount Due
                  </th>
                  <th className="text-left py-3 px-4 font-medium">
                    Pickup Date
                  </th>
                  <th className="text-left py-3 px-4 font-medium">Status</th>
                  <th className="text-left py-3 px-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingPayments.map((payment) => (
                  <tr key={payment.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4 font-mono text-sm">
                      <div className="flex items-center gap-2">
                        <Hash className="h-4 w-4 text-gray-500" />
                        {payment.notification.referenceNumber}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-gray-500" />
                          <span className="font-medium">
                            {payment.notification.farmerDetails?.name ||
                              "Unknown Farmer"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Mail className="h-3 w-3" />
                          {payment.notification.farmerDetails?.email || "N/A"}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Phone className="h-3 w-3" />
                          {payment.notification.farmerDetails?.contact_number ||
                            "N/A"}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <MapPin className="h-3 w-3" />
                          <span className="truncate max-w-32">
                            {payment.notification.farmerDetails?.address ||
                              "N/A"}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Truck className="h-4 w-4 text-blue-500" />
                          <span className="font-medium">
                            {payment.driver?.name || "Unknown Driver"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Phone className="h-3 w-3" />
                          {payment.driver?.phone || "N/A"}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <CreditCard className="h-3 w-3" />
                          <span className="font-mono">
                            {payment.driver?.plate_no || "N/A"}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Wheat className="h-4 w-4 text-green-600" />
                          <span className="font-medium">
                            {payment.notification.products.length} item
                            {payment.notification.products.length > 1
                              ? "s"
                              : ""}
                          </span>
                        </div>
                        <div className="space-y-1">
                          {payment.notification.products.map(
                            (product, index) => (
                              <div
                                key={index}
                                className="text-sm text-gray-600"
                              >
                                {product.productName}:{" "}
                                {product.amount.toLocaleString()} kg
                                {product.price && (
                                  <span className="ml-2 text-green-600">
                                    @ {formatCurrency(product.price)}
                                  </span>
                                )}
                              </div>
                            ),
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-blue-600" />
                        <span className="text-sm truncate max-w-32">
                          {getPickupLocationDisplay(
                            payment.notification.pickup_location,
                          )}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium text-red-600">
                      {formatCurrency(
                        payment.notification.totalPrice ||
                          payment.notification.price ||
                          0,
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-blue-600" />
                        <span className="text-sm">
                          {formatDate(payment.notification.created_at)}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(payment.status)}
                        <Badge variant={getStatusVariant(payment.status)}>
                          {payment.status === "picked"
                            ? "Pending Payment"
                            : payment.status}
                        </Badge>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openActionModal(payment)}
                        className="flex items-center gap-2"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                        Process
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pendingPayments.length === 0 && !loading && (
            <div className="text-center py-8 text-gray-500">
              No pending payments found.
            </div>
          )}
        </div>
      </div>

      {/* Action Modal */}
      <Dialog open={isActionModalOpen} onOpenChange={setIsActionModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Process Payment</DialogTitle>
            <DialogDescription>
              Select an action for payment{" "}
              <span className="font-mono">
                {selectedRequest?.notification.referenceNumber}
              </span>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search actions..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="max-h-60 overflow-y-auto">
              {filteredActions.length === 0 ? (
                <div className="p-4 text-center text-gray-500">
                  No actions found.
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredActions.map((action) => {
                    const Icon = action.icon;
                    return (
                      <Button
                        key={action.value}
                        variant="outline"
                        className="w-full justify-start gap-2"
                        onClick={() =>
                          handleActionSelect(action.value, selectedRequest!)
                        }
                      >
                        <Icon className="h-4 w-4" />
                        {action.label}
                      </Button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
          <div className="flex justify-end mt-4">
            <Button
              variant="outline"
              onClick={() => setIsActionModalOpen(false)}
            >
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <Dialog open={isConfirmationOpen} onOpenChange={setIsConfirmationOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedAction &&
                React.createElement(getActionIcon(selectedAction), {
                  className: "h-5 w-5",
                })}
              Confirm Payment Action
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to{" "}
              {getActionLabel(selectedAction).toLowerCase()} for{" "}
              <span className="font-mono">
                {selectedRequest?.notification.referenceNumber}
              </span>
              ?
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => setIsConfirmationOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={executeAction}>Confirm</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
