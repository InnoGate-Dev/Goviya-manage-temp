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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Wheat,
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
  Weight,
  Receipt,
  Hash,
  DollarSign,
  MapPin,
  User,
  Phone,
  Mail,
  Coins,
} from "lucide-react";
import {
  getAllHarvestNotifications,
  UpdateHarvestNotification,
  UpdateHarvestNotificationStatus,
} from "@/service/harvestrequest";
import { generateReferenceNumber } from "../../util/referanceNumGen";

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

const HarvestRequests = () => {
  const [notifications, setNotifications] = useState<HarvestNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] =
    useState<HarvestNotification | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        setLoading(true);
        const data = await getAllHarvestNotifications();
        // Assign a unique reference number to each notification
        const notificationsWithRef = data.map(
          (notification: HarvestNotification) => ({
            ...notification,
            referenceNumber:
              notification.referenceNumber || generateReferenceNumber(),
          }),
        );
        setNotifications(notificationsWithRef || []);
      } catch (error) {
        console.error("Error fetching harvest notifications:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  const approveRequest = async (request: HarvestNotification) => {
    try {
      // Calculate total price from products
      const calculatedTotalPrice = request.products.reduce(
        (sum, product) => sum + (product.productTotal || 0),
        0,
      );

      // Prepare the update data with raw numeric values
      const harvestNotificationUpdates = {
        status: "Approved",
        isSystemAdded: false,
        referenceNumber: request.referenceNumber,
        // Update products with price information
        products: request.products.map((product) => ({
          productName: product.productName,
          amount: product.amount,
          price: product.price || 0, // Store raw numeric price
          productTotal: product.productTotal || 0, // Store raw numeric total
        })),
        // Store raw numeric total price
        totalPrice: calculatedTotalPrice,
        // Keep the original price field for compatibility
        price: calculatedTotalPrice,
        // Add timestamp for approval
        approvedAt: new Date(),
      };

      // Update the database
      await UpdateHarvestNotification(request.id, harvestNotificationUpdates);

      // Update local state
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
      // You might want to show an error message to the user here
    }
  };

  const rejectRequest = async (requestId: string, reason?: string) => {
    try {
      // Update the database status
      await UpdateHarvestNotificationStatus(requestId, "Rejected");

      // Update local state
      setNotifications(
        notifications.map((req) =>
          req.id === requestId ? { ...req, status: "Rejected" } : req,
        ),
      );

      console.log(
        `Harvest request ${requestId} rejected. Reason: ${reason || "No reason provided"}`,
      );

      setRejectionReason("");
    } catch (error) {
      console.error("Error rejecting harvest request:", error);
      // You might want to show an error message to the user here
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
        <h1 className="text-3xl font-bold tracking-tight">
          Harvest Notification
        </h1>
        <p className="text-muted-foreground">
          Manage and review harvest notification from farmers.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Pending Notification
            </CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                notifications.filter(
                  (r) => r.status.toLowerCase() === "pending",
                ).length
              }
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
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
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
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
          <CardTitle>Harvest Notification</CardTitle>
          <CardDescription>
            Review and manage harvest notification from farmers.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reference #</TableHead>
                <TableHead>Farmer</TableHead>
                <TableHead>Products</TableHead>
                <TableHead>Total Quantity</TableHead>
                <TableHead>Total Amount</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {notifications.map((notification) => (
                <TableRow key={notification.id}>
                  <TableCell className="font-mono text-sm">
                    <div className="flex items-center gap-2">
                      <Hash className="h-4 w-4 text-gray-500" />
                      {notification.referenceNumber}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">
                    {notification.farmerDetails?.name || "Unknown Farmer"}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Wheat className="h-4 w-4 text-green-600" />
                      {notification.products.length} item
                      {notification.products.length > 1 ? "s" : ""}
                    </div>
                  </TableCell>
                  <TableCell>
                    {notification.products
                      .reduce((sum, p) => sum + p.amount, 0)
                      .toLocaleString()}{" "}
                    kg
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
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedRequest(notification);
                            setIsDialogOpen(true);
                          }}
                          className="flex items-center gap-2"
                        >
                          <Receipt className="h-4 w-4" />
                          View Details
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle className="flex items-center gap-2">
                            <Receipt className="h-5 w-5" />
                            Harvest Request Details
                          </DialogTitle>
                          <DialogDescription>
                            Request details for {notification.referenceNumber}
                          </DialogDescription>
                        </DialogHeader>

                        {selectedRequest && (
                          <div className="space-y-6">
                            <div className="bg-gray-50 p-4 rounded-lg">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <h3 className="font-semibold text-lg mb-2">
                                    Request Information
                                  </h3>
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                      <Hash className="h-4 w-4 text-gray-500" />
                                      <span className="font-mono text-sm">
                                        {selectedRequest.referenceNumber}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <Calendar className="h-4 w-4 text-gray-500" />
                                      <span className="text-sm">
                                        {formatDate(selectedRequest.created_at)}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-2 mt-2">
                                      {getStatusIcon(selectedRequest.status)}
                                      <Badge
                                        variant={getStatusVariant(
                                          selectedRequest.status,
                                        )}
                                      >
                                        {selectedRequest.status.toUpperCase()}
                                      </Badge>
                                    </div>
                                  </div>
                                </div>

                                <div>
                                  <h3 className="font-semibold text-lg mb-2">
                                    Farmer Details
                                  </h3>
                                  {selectedRequest.farmerDetails ? (
                                    <div className="space-y-1">
                                      <div className="flex items-center gap-2">
                                        <User className="h-4 w-4 text-gray-500" />
                                        <span className="font-medium">
                                          {selectedRequest.farmerDetails.name}
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <Mail className="h-4 w-4 text-gray-500" />
                                        <span className="text-sm text-gray-600">
                                          {selectedRequest.farmerDetails.email}
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <Phone className="h-4 w-4 text-gray-500" />
                                        <span className="text-sm text-gray-600">
                                          {
                                            selectedRequest.farmerDetails
                                              .contact_number
                                          }
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <MapPin className="h-4 w-4 text-gray-500" />
                                        <span className="text-sm text-gray-600">
                                          {
                                            selectedRequest.farmerDetails
                                              .address
                                          }
                                        </span>
                                      </div>
                                    </div>
                                  ) : (
                                    <p className="text-sm text-gray-500">
                                      No farmer details available
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="bg-blue-50 p-4 rounded-lg">
                              <h3 className="font-semibold text-lg mb-2">
                                Pickup Location
                              </h3>
                              <div className="flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-blue-600" />
                                <span className="text-sm">
                                  {getPickupLocationDisplay(
                                    selectedRequest.pickup_location,
                                  )}
                                </span>
                              </div>
                            </div>

                            <div>
                              <h3 className="font-semibold text-lg mb-3">
                                Product Details
                              </h3>
                              <div className="border rounded-lg overflow-hidden">
                                <Table>
                                  <TableHeader>
                                    <TableRow className="bg-gray-50">
                                      <TableHead className="w-[50px]">
                                        #
                                      </TableHead>
                                      <TableHead>Product Name</TableHead>
                                      <TableHead className="text-right">
                                        Unit Price
                                      </TableHead>
                                      <TableHead className="text-right">
                                        Quantity (kg)
                                      </TableHead>
                                      <TableHead className="text-right">
                                        Total Price
                                      </TableHead>
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {selectedRequest.products.map(
                                      (product, index) => (
                                        <TableRow key={index}>
                                          <TableCell className="font-medium">
                                            {index + 1}
                                          </TableCell>
                                          <TableCell>
                                            <div className="flex items-center gap-2">
                                              <Wheat className="h-4 w-4 text-green-600" />
                                              {product.productName}
                                            </div>
                                          </TableCell>
                                          <TableCell className="text-right">
                                            {product.price
                                              ? formatCurrency(product.price)
                                              : "N/A"}
                                          </TableCell>
                                          <TableCell className="text-right">
                                            {product.amount.toLocaleString()} kg
                                          </TableCell>
                                          <TableCell className="text-right font-medium">
                                            {product.productTotal
                                              ? formatCurrency(
                                                  product.productTotal,
                                                )
                                              : "N/A"}
                                          </TableCell>
                                        </TableRow>
                                      ),
                                    )}
                                  </TableBody>
                                </Table>
                              </div>
                            </div>

                            {selectedRequest.notes && (
                              <div className="bg-yellow-50 p-4 rounded-lg">
                                <h3 className="font-semibold text-lg mb-2">
                                  Notes
                                </h3>
                                <p className="text-sm">
                                  {selectedRequest.notes}
                                </p>
                              </div>
                            )}

                            <div className="bg-gray-50 p-4 rounded-lg">
                              <h3 className="font-semibold text-lg mb-3">
                                Order Summary
                              </h3>
                              <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                  <span className="text-sm">
                                    Total Quantity:
                                  </span>
                                  <span className="font-medium">
                                    {selectedRequest.products
                                      .reduce((sum, p) => sum + p.amount, 0)
                                      .toLocaleString()}{" "}
                                    kg
                                  </span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-sm">
                                    Number of Products:
                                  </span>
                                  <span className="font-medium">
                                    {selectedRequest.products.length}
                                  </span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-sm">Subtotal:</span>
                                  <span className="font-medium">
                                    {formatCurrency(
                                      selectedRequest.products.reduce(
                                        (sum, p) => sum + (p.productTotal || 0),
                                        0,
                                      ),
                                    )}
                                  </span>
                                </div>
                                <div className="border-t my-2"></div>
                                <div className="flex justify-between items-center text-lg font-bold">
                                  <span>Total Amount:</span>
                                  <span className="text-green-600">
                                    {formatCurrency(
                                      selectedRequest.totalPrice ||
                                        selectedRequest.price ||
                                        selectedRequest.products.reduce(
                                          (sum, p) =>
                                            sum + (p.productTotal || 0),
                                          0,
                                        ),
                                    )}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {selectedRequest.status.toLowerCase() ===
                              "pending" && (
                              <div className="border-t pt-4">
                                <Label className="text-sm font-medium mb-3 block">
                                  Request Actions
                                </Label>
                                <div className="flex gap-2">
                                  <Button
                                    onClick={() => {
                                      approveRequest(selectedRequest);
                                      setIsDialogOpen(false);
                                    }}
                                    className="flex items-center gap-2"
                                  >
                                    <CheckCircle className="h-4 w-4" />
                                    Approve Request
                                  </Button>
                                  <Button
                                    variant="destructive"
                                    className="flex items-center gap-2"
                                    onClick={() => {
                                      rejectRequest(
                                        selectedRequest.id,
                                        rejectionReason,
                                      );
                                      setIsDialogOpen(false);
                                    }}
                                  >
                                    <XCircle className="h-4 w-4" />
                                    Reject Request
                                  </Button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </DialogContent>
                    </Dialog>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {notifications.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No harvest requests found.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default HarvestRequests;
