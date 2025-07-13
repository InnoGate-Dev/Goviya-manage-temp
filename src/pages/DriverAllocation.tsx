import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
} from "lucide-react";
import {
  getAllHarvestNotifications,
  UpdateHarvestNotification,
  UpdateHarvestNotificationStatus,
} from "@/service/harvestrequest";
import { generateReferenceNumber } from "../util/referanceNumGen";
import {
  allocateDriver,
  getApprovedHarvestNotifications,
} from "@/service/driverAllocationService";
import { fetchDrivers } from "@/service/driverService";

// Enhanced Product interface to include price details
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
  name: string;
  email: string;
  phone: string;
  plate_no: string;
}

interface HarvestNotification {
  id: string;
  farmer_id: string;
  farmerDetails: FarmerDetails;
  created_at: any; // Firestore Timestamp
  isActive: boolean;
  isComplete: boolean;
  notes: string;
  pickup_location: PickupLocation;
  price: number;
  totalPrice?: number;
  products: Product[];
  referenceNumber: string;
  status: string;
}

export const DriverAllocationHarvestRequests = () => {
  const [notifications, setNotifications] = useState<HarvestNotification[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] =
    useState<HarvestNotification | null>(null);
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState<string>("");
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  const loadDrivers = async () => {
    try {
      const fetchedDrivers = await fetchDrivers();
      setDrivers(fetchedDrivers);
      return fetchedDrivers;
    } catch (error) {
      console.error("Error fetching drivers:", error);
      return [];
    }
  };

  // Action menu items including drivers
  const generateActionItems = (drivers: Driver[]) => [
    ...drivers.map((driver) => ({
      value: `${driver.id}`,
      label: `Assign Driver: ${driver.name} (${driver.plate_no})`,
      icon: User,
    })),
  ];

  const [actionItems, setActionItems] = useState<
    { value: string; label: string; icon: any }[]
  >(generateActionItems([]));

  const filteredActions = actionItems.filter((item) =>
    item.label.toLowerCase().includes(searchValue.toLowerCase()),
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch drivers
        const fetchedDrivers = await loadDrivers();
        setActionItems(generateActionItems(fetchedDrivers));

        // Fetch notifications
        const data = await getApprovedHarvestNotifications();
        const notificationsWithRef = data.map(
          (notification: HarvestNotification) => ({
            ...notification,
            referenceNumber: notification.referenceNumber,
          }),
        );
        setNotifications(notificationsWithRef || []);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const openActionModal = (request: HarvestNotification) => {
    setSelectedRequest(request);
    setIsActionModalOpen(true);
    setSearchValue("");
  };

  const handleActionSelect = (action: string, request: HarvestNotification) => {
    setSelectedAction(action);
    setSelectedRequest(request);
    setIsConfirmationOpen(true);
    setIsActionModalOpen(false);
  };

  const executeAction = async () => {
    if (!selectedRequest || !selectedAction) return;

    try {
      if (selectedAction.startsWith("assign_driver_")) {
        const driverPlateNo = selectedAction.split("_")[2];
        console.log(
          `Assign driver with plate ${driverPlateNo} to:`,
          selectedRequest.id,
        );
      } else {
        switch (selectedAction) {
          case "approve":
            await approveRequest(selectedRequest);
            break;
          case "reject":
            await rejectRequest(selectedRequest.id);
            break;
          case "update_status":
            console.log("Update status for:", selectedRequest.id);
            break;
          case "view_history":
            console.log("View history for:", selectedRequest.id);
            break;
        }
      }
      console.log(
        `Action "${selectedAction}" executed for request:`,
        selectedRequest.id,
      );
      await allocateDriver(selectedRequest.id, selectedAction);
    } catch (error) {
      console.error("Error executing action:", error);
    } finally {
      setIsConfirmationOpen(false);
      setSelectedAction("");
      setSelectedRequest(null);
    }
  };

  const approveRequest = async (request: HarvestNotification) => {
    try {
      const calculatedTotalPrice = request.products.reduce(
        (sum, product) => sum + (product.productTotal || 0),
        0,
      );

      const harvestNotificationUpdates = {
        status: "Approved",
        referenceNumber: request.referenceNumber,
        products: request.products.map((product) => ({
          productName: product.productName,
          amount: product.amount,
          price: product.price || 0,
          productTotal: product.productTotal || 0,
        })),
        totalPrice: calculatedTotalPrice,
        price: calculatedTotalPrice,
        approvedAt: new Date(),
      };

      await UpdateHarvestNotification(request.id, harvestNotificationUpdates);

      setNotifications(
        notifications.map((req) =>
          req.id === request.id
            ? { ...req, status: "Approved", totalPrice: calculatedTotalPrice }
            : req,
        ),
      );

      console.log(`Harvest request ${request.id} approved successfully`);
    } catch (error) {
      console.error("Error approving harvest request:", error);
    }
  };

  const rejectRequest = async (requestId: string, reason?: string) => {
    try {
      await UpdateHarvestNotificationStatus(requestId, "Rejected");
      setNotifications(
        notifications.map((req) =>
          req.id === requestId ? { ...req, status: "Rejected" } : req,
        ),
      );

      console.log(
        `Harvest request ${requestId} rejected. Reason: ${reason || "No reason provided"}`,
      );
    } catch (error) {
      console.error("Error rejecting harvest request:", error);
    }
  };

  const getStatusIcon = (status: string) => {
    const lowerStatus = status.toLowerCase();
    switch (lowerStatus) {
      case "approved":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "rejected":
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getStatusVariant = (status: string) => {
    const lowerStatus = status.toLowerCase();
    switch (lowerStatus) {
      case "approved":
        return "default" as const;
      case "rejected":
        return "destructive" as const;
      default:
        return "secondary" as const;
    }
  };

  const getTotalQuantity = () => {
    return notifications.reduce((total, notification) => {
      return (
        total +
        notification.products.reduce((sum, product) => sum + product.amount, 0)
      );
    }, 0);
  };

  const getTotalValue = () => {
    return notifications.reduce(
      (total, notification) =>
        total + (notification.totalPrice || notification.price || 0),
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
        <div className="text-lg">Loading harvest requests...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Harvest Requests</h1>
        <p className="text-muted-foreground">
          Manage and review harvest requests from farmers.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Approved Requests
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                notifications.filter(
                  (r) => r.status.toLowerCase() === "approved",
                ).length
              }
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space roughly-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Quantity
            </CardTitle>
            <Weight className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {getTotalQuantity().toLocaleString()} kg
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <Coins className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(getTotalValue())}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Harvest Requests</CardTitle>
          <CardDescription>
            Review and manage harvest requests from farmers.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reference #</TableHead>
                  <TableHead>Farmer Details</TableHead>
                  <TableHead>Products</TableHead>
                  <TableHead>Pickup Location</TableHead>
                  <TableHead>Total Amount</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {notifications.map((notification) => (
                  <TableRow key={notification.id} className="hover:bg-gray-50">
                    <TableCell className="font-mono text-sm">
                      <div className="flex items-center gap-2">
                        <Hash className="h-4 w-4 text-gray-500" />
                        {notification.referenceNumber}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-gray-500" />
                          <span className="font-medium">
                            {notification.farmerDetails?.name ||
                              "Unknown Farmer"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Mail className="h-3 w-3" />
                          {notification.farmerDetails?.email || "N/A"}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Phone className="h-3 w-3" />
                          {notification.farmerDetails?.contact_number || "N/A"}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Wheat className="h-4 w-4 text-green-600" />
                          <span className="font-medium">
                            {notification.products.length} item
                            {notification.products.length > 1 ? "s" : ""}
                          </span>
                        </div>
                        <div className="space-y-1">
                          {notification.products.map((product, index) => (
                            <div key={index} className="text-sm text-gray-600">
                              {product.productName}:{" "}
                              {product.amount.toLocaleString()} kg
                              {product.price && (
                                <span className="ml-2 text-green-600">
                                  @ {formatCurrency(product.price)}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-blue-600" />
                        <span className="text-sm truncate">
                          {getPickupLocationDisplay(
                            notification.pickup_location,
                          )}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium text-green-600">
                      {formatCurrency(
                        notification.totalPrice || notification.price || 0,
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-blue-600" />
                        {formatDate(notification.created_at)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(notification.status)}
                        <Badge variant={getStatusVariant(notification.status)}>
                          {notification.status}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openActionModal(notification)}
                        className="flex items-center gap-2"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                        Allocate Driver
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {notifications.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No harvest requests found.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Action Modal */}
      <Dialog open={isActionModalOpen} onOpenChange={setIsActionModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Select Driver</DialogTitle>
            <DialogDescription>
              Choose a Driver to pick up harvest{" "}
              <span className="font-mono">
                {selectedRequest?.referenceNumber}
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
              Confirm Action
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to{" "}
              {getActionLabel(selectedAction).toLowerCase()} for request{" "}
              <span className="font-mono">
                {selectedRequest?.referenceNumber}
              </span>
              ACA ?{" "}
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
};
