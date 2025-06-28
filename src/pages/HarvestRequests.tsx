import React, { useState } from "react";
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
} from "lucide-react";

interface Product {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  unit: string;
}

interface HarvestRequest {
  id: string;
  referenceNumber: string;
  farmerId: string;
  farmerName: string;
  farmerContact: string;
  products: Product[];
  requestedDate: Date;
  status: "pending" | "approved" | "rejected";
  totalAmount: number;
}

const HarvestRequests = () => {
  const [requests, setRequests] = useState<HarvestRequest[]>([
    {
      id: "1",
      referenceNumber: "HR-2024-001",
      farmerId: "f1",
      farmerName: "Robert Johnson",
      farmerContact: "+1 (555) 123-4567",
      products: [
        {
          id: "p1",
          name: "Basmati Rice",
          quantity: 1500,
          unitPrice: 2.5,
          unit: "kg",
        },
        {
          id: "p2",
          name: "Brown Rice",
          quantity: 1000,
          unitPrice: 3.0,
          unit: "kg",
        },
      ],
      requestedDate: new Date("2024-01-25"),
      status: "pending",
      totalAmount: 6750,
    },
    {
      id: "2",
      referenceNumber: "HR-2024-002",
      farmerId: "f2",
      farmerName: "Maria Garcia",
      farmerContact: "+1 (555) 987-6543",
      products: [
        {
          id: "p3",
          name: "Cherry Tomatoes",
          quantity: 800,
          unitPrice: 4.5,
          unit: "kg",
        },
        {
          id: "p4",
          name: "Roma Tomatoes",
          quantity: 1000,
          unitPrice: 3.25,
          unit: "kg",
        },
      ],
      requestedDate: new Date("2024-01-28"),
      status: "approved",
      totalAmount: 6850,
    },
    {
      id: "3",
      referenceNumber: "HR-2024-003",
      farmerId: "f3",
      farmerName: "David Chen",
      farmerContact: "+1 (555) 456-7890",
      products: [
        {
          id: "p5",
          name: "Sweet Corn",
          quantity: 2000,
          unitPrice: 1.8,
          unit: "kg",
        },
        {
          id: "p6",
          name: "Field Corn",
          quantity: 1200,
          unitPrice: 1.5,
          unit: "kg",
        },
      ],
      requestedDate: new Date("2024-01-30"),
      status: "pending",
      totalAmount: 5400,
    },
    {
      id: "4",
      referenceNumber: "HR-2024-004",
      farmerId: "f4",
      farmerName: "Sarah Williams",
      farmerContact: "+1 (555) 321-0987",
      products: [
        {
          id: "p7",
          name: "Whole Wheat",
          quantity: 1500,
          unitPrice: 2.2,
          unit: "kg",
        },
      ],
      requestedDate: new Date("2024-01-22"),
      status: "rejected",
      totalAmount: 3300,
    },
  ]);

  const [selectedRequest, setSelectedRequest] = useState<HarvestRequest | null>(
    null,
  );
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  const approveRequest = (requestId: string) => {
    setRequests(
      requests.map((req) =>
        req.id === requestId ? { ...req, status: "approved" } : req,
      ),
    );
    console.log(`Harvest request ${requestId} approved`);
  };

  const rejectRequest = (requestId: string, reason?: string) => {
    setRequests(
      requests.map((req) =>
        req.id === requestId ? { ...req, status: "rejected" } : req,
      ),
    );
    console.log(
      `Harvest request ${requestId} rejected. Reason: ${reason || "No reason provided"}`,
    );
    setRejectionReason("");
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "rejected":
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "approved":
        return "default" as const;
      case "rejected":
        return "destructive" as const;
      default:
        return "secondary" as const;
    }
  };

  const getTotalQuantity = () => {
    return requests.reduce((total, request) => {
      return (
        total +
        request.products.reduce((sum, product) => sum + product.quantity, 0)
      );
    }, 0);
  };

  const getTotalValue = () => {
    return requests.reduce((total, request) => total + request.totalAmount, 0);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Harvest Requests</h1>
        <p className="text-muted-foreground">
          Manage and review harvest requests from farmers.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Pending Requests
            </CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {requests.filter((r) => r.status === "pending").length}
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
              {requests.filter((r) => r.status === "approved").length}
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
            <DollarSign className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${getTotalValue().toLocaleString()}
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
              {requests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell className="font-mono text-sm">
                    <div className="flex items-center gap-2">
                      <Hash className="h-4 w-4 text-gray-500" />
                      {request.referenceNumber}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">
                    {request.farmerName}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Wheat className="h-4 w-4 text-green-600" />
                      {request.products.length} item
                      {request.products.length > 1 ? "s" : ""}
                    </div>
                  </TableCell>
                  <TableCell>
                    {request.products
                      .reduce((sum, p) => sum + p.quantity, 0)
                      .toLocaleString()}{" "}
                    kg
                  </TableCell>
                  <TableCell className="font-medium text-green-600">
                    ${request.totalAmount.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-blue-600" />
                      {request.requestedDate.toLocaleDateString()}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(request.status)}
                      <Badge variant={getStatusVariant(request.status)}>
                        {request.status}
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
                            setSelectedRequest(request);
                            setIsDialogOpen(true);
                          }}
                          className="flex items-center gap-2"
                        >
                          <Receipt className="h-4 w-4" />
                          View Details
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle className="flex items-center gap-2">
                            <Receipt className="h-5 w-5" />
                            Harvest Request Details
                          </DialogTitle>
                          <DialogDescription>
                            Invoice for request{" "}
                            {selectedRequest?.referenceNumber}
                          </DialogDescription>
                        </DialogHeader>

                        {selectedRequest && (
                          <div className="space-y-6">
                            {/* Header Information */}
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
                                        {selectedRequest.requestedDate.toLocaleDateString()}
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
                                  <div className="space-y-1">
                                    <p className="font-medium">
                                      {selectedRequest.farmerName}
                                    </p>
                                    <p className="text-sm text-gray-600">
                                      ID: {selectedRequest.farmerId}
                                    </p>
                                    <p className="text-sm text-gray-600">
                                      {selectedRequest.farmerContact}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Products Table */}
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
                                        Quantity
                                      </TableHead>
                                      <TableHead className="text-right">
                                        Unit Price
                                      </TableHead>
                                      <TableHead className="text-right">
                                        Total Price
                                      </TableHead>
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {selectedRequest.products.map(
                                      (product, index) => (
                                        <TableRow key={product.id}>
                                          <TableCell className="font-medium">
                                            {index + 1}
                                          </TableCell>
                                          <TableCell>
                                            <div className="flex items-center gap-2">
                                              <Wheat className="h-4 w-4 text-green-600" />
                                              {product.name}
                                            </div>
                                          </TableCell>
                                          <TableCell className="text-right">
                                            {product.quantity.toLocaleString()}{" "}
                                            {product.unit}
                                          </TableCell>
                                          <TableCell className="text-right">
                                            ${product.unitPrice.toFixed(2)} /{" "}
                                            {product.unit}
                                          </TableCell>
                                          <TableCell className="text-right font-medium">
                                            $
                                            {(
                                              product.quantity *
                                              product.unitPrice
                                            ).toLocaleString()}
                                          </TableCell>
                                        </TableRow>
                                      ),
                                    )}
                                  </TableBody>
                                </Table>
                              </div>
                            </div>

                            {/* Summary */}
                            <div className="bg-gray-50 p-4 rounded-lg">
                              <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                  <span className="text-sm">
                                    Total Quantity:
                                  </span>
                                  <span className="font-medium">
                                    {selectedRequest.products
                                      .reduce((sum, p) => sum + p.quantity, 0)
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
                                <div className="border-t my-2"></div>
                                <div className="flex justify-between items-center text-lg font-bold">
                                  <span>Total Amount:</span>
                                  <span className="text-green-600">
                                    $
                                    {selectedRequest.totalAmount.toLocaleString()}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Actions */}
                            {selectedRequest.status === "pending" && (
                              <div className="border-t pt-4">
                                <Label className="text-sm font-medium mb-3 block">
                                  Request Actions
                                </Label>
                                <div className="flex gap-2">
                                  <Button
                                    onClick={() => {
                                      approveRequest(selectedRequest.id);
                                      setIsDialogOpen(false);
                                    }}
                                    className="flex items-center gap-2"
                                  >
                                    <CheckCircle className="h-4 w-4" />
                                    Approve Request
                                  </Button>
                                  <Dialog>
                                    <DialogTrigger asChild>
                                      <Button
                                        variant="destructive"
                                        className="flex items-center gap-2"
                                      >
                                        <XCircle className="h-4 w-4" />
                                        Reject Request
                                      </Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                      <DialogHeader>
                                        <DialogTitle>
                                          Reject Harvest Request
                                        </DialogTitle>
                                        <DialogDescription>
                                          Please provide a reason for rejecting
                                          request{" "}
                                          {selectedRequest.referenceNumber}.
                                        </DialogDescription>
                                      </DialogHeader>
                                      <div className="space-y-4">
                                        <div>
                                          <Label htmlFor="rejection-reason">
                                            Rejection Reason
                                          </Label>
                                          <Textarea
                                            id="rejection-reason"
                                            placeholder="Enter reason for rejection..."
                                            value={rejectionReason}
                                            onChange={(e) =>
                                              setRejectionReason(e.target.value)
                                            }
                                            className="min-h-[100px]"
                                          />
                                        </div>
                                        <div className="flex gap-2">
                                          <Button
                                            onClick={() => {
                                              rejectRequest(
                                                selectedRequest.id,
                                                rejectionReason,
                                              );
                                              setIsDialogOpen(false);
                                            }}
                                            variant="destructive"
                                          >
                                            Confirm Rejection
                                          </Button>
                                          <DialogTrigger asChild>
                                            <Button variant="outline">
                                              Cancel
                                            </Button>
                                          </DialogTrigger>
                                        </div>
                                      </div>
                                    </DialogContent>
                                  </Dialog>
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
        </CardContent>
      </Card>
    </div>
  );
};

export default HarvestRequests;
